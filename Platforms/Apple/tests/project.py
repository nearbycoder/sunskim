"""Check the exact published project ZIP, including paths, graph, resources and shared schemes.

Uses the test-only Python packages openstep-parser and Pillow.
"""
from argparse import ArgumentParser
from hashlib import sha256
import io
import json
from pathlib import Path
import plistlib
import stat
import sys
from xml.etree import ElementTree as xml
from zipfile import ZipFile

from openstep_parser import OpenStepDecoder
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from Apple import xcode
from Apple.toolchain import HERE, MAC_SANDBOX, MIN_OS, frameworks
from release import FILES, VERSION, check_names, published_files, require


def graph(files):
    pbx = 'SUNSKIM.xcodeproj/'
    project = OpenStepDecoder.ParseFromFile(io.StringIO(files[pbx+'project.pbxproj'].decode()))
    nodes = project['objects']
    visited = set()

    def ref(key, kind):
        node = nodes[key]
        require(node['isa'] == kind, 'Wrong class at '+key)
        visited.add(key)
        return node

    def configs(node):
        settings = ref(node['buildConfigurationList'], 'XCConfigurationList')
        modes = [ref(k, 'XCBuildConfiguration') for k in settings['buildConfigurations']]
        require([c['name'] for c in modes] == ['Debug', 'Release'], 'Build configurations')
        return [c['buildSettings'] for c in modes]

    def walk(key):
        if nodes[key]['isa'] == 'PBXGroup':
            for item in ref(key, 'PBXGroup')['children']:
                walk(item)
        else:
            f = ref(key, 'PBXFileReference')
            if f['sourceTree']=='<group>':
                prefix = f['path']+'/'
                require(f['path'] in files or any(n.startswith(prefix) for n in files), 'Missing '+prefix)

    root = ref(project['rootObject'], 'PBXProject')
    walk(root['mainGroup'])
    for settings in configs(root):
        require(settings['CLANG_ENABLE_OBJC_ARC']=='YES' and settings['MARKETING_VERSION']==VERSION,
                'Project version and ARC')
    for platform, target in zip(xcode.TARGETS, root['targets'], strict=True):
        ios = platform=='ios'
        app = ref(target, 'PBXNativeTarget')
        name = xcode.TARGETS[platform]
        require(app['name']==name and app['productType']=='com.apple.product-type.application'
                and not app['dependencies'] and not app['buildRules'], 'Unexpected target')
        product = ref(app['productReference'], 'PBXFileReference')
        require(product['path']=='SUNSKIM.app' and product['sourceTree']=='BUILT_PRODUCTS_DIR','Product name')
        for options in configs(app):
            require('DEVELOPMENT_TEAM' not in options and
                    'SK_IOS='+str(int(ios)) in options['GCC_PREPROCESSOR_DEFINITIONS'], 'SDK selector')
            info = plistlib.loads(files[options['INFOPLIST_FILE']])
            require(info['CFBundleExecutable']=='$(EXECUTABLE_NAME)' and
                    info['CFBundleIdentifier']=='$(PRODUCT_BUNDLE_IDENTIFIER)', 'Personal signing variables')
            if ios:
                require(options['CODE_SIGN_STYLE']=='Automatic' and options['TARGETED_DEVICE_FAMILY']=='1,2'
                        and options['IPHONEOS_DEPLOYMENT_TARGET']==MIN_OS[platform]
                        and options['SUPPORTED_PLATFORMS']=='iphoneos iphonesimulator'
                        and options['ASSETCATALOG_COMPILER_APPICON_NAME']=='AppIcon', 'iOS target settings')
                scenes = info['UIApplicationSceneManifest']['UISceneConfigurations']
                require(scenes['UIWindowSceneSessionRoleApplication'][0]['UISceneDelegateClassName']=='SKScene',
                        'Missing iOS scene')
            else:
                require(options['CODE_SIGN_IDENTITY']=='-' and options['MACOSX_DEPLOYMENT_TARGET']==MIN_OS[platform]
                        and plistlib.loads(files[options['CODE_SIGN_ENTITLEMENTS']])==MAC_SANDBOX
                        and info['CFBundleIconFile']=='Sunskim.icns', 'Mac target settings')
        phases = {'Sources':{'Sunskim.m'},
                  'Frameworks':{'System/Library/Frameworks/'+f+'.framework' for f in frameworks(platform)},
                  'Resources':{'Site','Catalog.plist','Controller.js','Assets.xcassets' if ios else 'Sunskim.icns'}}
        for kind, code in zip(phases, app['buildPhases'], strict=True):
            phase = ref(code, 'PBX'+kind+'BuildPhase')
            refs = [ref(ref(k,'PBXBuildFile')['fileRef'],'PBXFileReference') for k in phase['files']]
            require({f['path'] for f in refs}==phases[kind] and len(refs)==len(phases[kind]),'Wrong '+kind)
            for f in refs:
                if kind=='Frameworks':
                    require(f['sourceTree']=='SDKROOT', 'Local SDK reference')
                if f['path']=='Site':
                    require(f['lastKnownFileType']=='folder', 'Site must preserve nested paths')
        scheme = xml.fromstring(files[pbx+'xcshareddata/xcschemes/'+name+'.xcscheme'])
        references = list(scheme.iter('BuildableReference'))
        require(len(references)==3 and all(r.get('BlueprintIdentifier')==target
                and r.get('BlueprintName')==name and r.get('BuildableName')=='SUNSKIM.app'
                and r.get('ReferencedContainer')=='container:SUNSKIM.xcodeproj' for r in references)
                and not list(scheme.iter('ExecutionAction')), 'Invalid scheme')
    require(visited==nodes.keys(), 'Unreferenced project objects')
    print('PASS', len(nodes), 'objects, two schemes, both SDKs, four configurations, all build phases')


def verify(folder, downloads):
    bundle = (folder/xcode.NAME).read_bytes()
    require((folder/xcode.CHECKSUM).read_bytes()==(sha256(bundle).hexdigest()+'  '+xcode.NAME+'\n').encode(),
            'Mismatched kit checksum')
    inputs = {FILES[key]:(downloads/FILES[key]).read_bytes() for key in ('mac','ios')}
    inventory = published_files()
    require(xcode.files(inputs, inventory)[xcode.NAME]==bundle, 'Project is not reproducible')
    for name in inputs:
        try:
            xcode.files({**inputs,name:inputs[name][:-1]},inventory)
        except ValueError as e:
            require('unverified' in str(e), 'Wrong rejection')
        else:
            raise ValueError('Damaged download was accepted')
    with ZipFile(io.BytesIO(bundle)) as archive:
        check_names(archive.namelist())
        files = {}
        for item in archive.infolist():
            require(item.filename.startswith('SUNSKIM/') and item.external_attr>>16==stat.S_IFREG|0o644,
                    'Unexpected path or executable')
            files[item.filename.removeprefix('SUNSKIM/')] = archive.read(item)
    graph(files)
    for src in ('Request.h','Sunskim.m','Controller.js','Start here.txt'):
        require(files[src]==(HERE/src).read_bytes(), 'Changed source '+src)
    icon = 'Assets.xcassets/AppIcon.appiconset/'
    asset, = json.loads(files[icon+'Contents.json'])['images']
    image = Image.open(io.BytesIO(files[icon+asset['filename']]))
    require(image.mode=='RGB' and image.size==(1024,1024), 'Non-opaque iOS icon')
    catalog = plistlib.loads(files['Catalog.plist'])
    require(len(catalog)==82, 'Unexpected game inventory')
    for ios, prefix in [(True,'Payload/SUNSKIM.app/'),(False,'SUNSKIM.app/Contents/Resources/')]:
        with ZipFile(io.BytesIO(inputs[FILES['ios' if ios else 'mac']])) as archive:
            if ios:
                icons = [n for n in archive.namelist() if n.startswith(prefix+'AppIcon')]
                require(len(icons)==14, 'Missing iOS icon')
                for n in icons:
                    icon = Image.open(io.BytesIO(archive.read(n)))
                    require(image.resize(icon.size,Image.Resampling.LANCZOS).tobytes()==icon.tobytes(),
                            'Different icon '+n)
            else:
                require(archive.read(prefix+'Sunskim.icns')==files['Sunskim.icns'],'Changed Mac icon')
            for path in ['Catalog.plist','Controller.js',*('Site'+n for n in catalog)]:
                require(files[path]==archive.read(prefix+path), 'Changed game resource '+path)
    print('PASS all 82 game resources in both apps, both icons, reproducible ZIP and failed-input checks')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--downloads', type=Path, default=xcode.DEST)
    args = parser.parse_args()
    verify(args.folder, args.downloads)
