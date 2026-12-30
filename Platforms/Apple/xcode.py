"""Build an offline, personally signable Xcode project from the two verified Apple apps."""
from argparse import ArgumentParser
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import plistlib
import re
import stat
import sys
from xml.etree import ElementTree as xml
from zipfile import ZipFile, ZipInfo

if __name__ == '__main__':
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from Apple.toolchain import HERE, MAC_SANDBOX, MIN_OS, frameworks
from release import DEST, FILES, ROOT, VERSION, check_names, published_files, require


PREFIX = f'apple/{VERSION}/'
NAME = f'Sunskim-{VERSION}-Xcode.zip'
CHECKSUM = NAME+'.sha256'
SOURCES = ('Sunskim.m', 'Request.h', 'AppIcon1024.png', 'Start here.txt')
TARGETS = {'ios': 'SUNSKIM iOS', 'macos': 'SUNSKIM Mac'}


def scheme(target, name):
    """A single shared Run scheme per platform. No scripts or external actions."""
    root = xml.Element('Scheme', LastUpgradeVersion='1600', version='1.7')
    build = xml.SubElement(root, 'BuildAction', parallelizeBuildables='YES', buildImplicitDependencies='YES')
    entry = xml.SubElement(xml.SubElement(build, 'BuildActionEntries'), 'BuildActionEntry',
                           buildForTesting='YES', buildForRunning='YES', buildForProfiling='YES',
                           buildForArchiving='YES', buildForAnalyzing='YES')

    def reference(parent):
        xml.SubElement(parent, 'BuildableReference', BuildableIdentifier='primary', BlueprintIdentifier=target,
                       BuildableName='SUNSKIM.app', BlueprintName=name, ReferencedContainer='container:SUNSKIM.xcodeproj')

    reference(entry)
    tools = dict(selectedDebuggerIdentifier='Xcode.DebuggerFoundation.Debugger.LLDB',
                 selectedLauncherIdentifier='Xcode.DebuggerFoundation.Launcher.LLDB')
    test = xml.SubElement(root, 'TestAction', buildConfiguration='Debug', **tools)
    xml.SubElement(test, 'Testables')
    run = xml.SubElement(root, 'LaunchAction', buildConfiguration='Debug', launchStyle='0',
                         useCustomWorkingDirectory='NO', ignoresPersistentStateOnLaunch='NO',
                         debugDocumentVersioning='YES', allowLocationSimulation='NO', **tools)
    profile = xml.SubElement(root, 'ProfileAction', buildConfiguration='Release', useCustomWorkingDirectory='NO')
    for action in (run, profile):
        reference(xml.SubElement(action, 'BuildableProductRunnable', runnableDebuggingMode='0'))
    xml.SubElement(root, 'AnalyzeAction', buildConfiguration='Debug')
    xml.SubElement(root, 'ArchiveAction', buildConfiguration='Release', revealArchiveInOrganizer='YES')
    xml.indent(root, space='   ')
    return xml.tostring(root, encoding='utf-8', xml_declaration=True)+b'\n'


def openstep(value, depth=0):
    """Serialize only the dictionaries, arrays and strings used by project.pbxproj."""
    pad = '\t'*depth
    if isinstance(value, dict):
        # Keep the conventional section comments for IDEs and project tools.
        if value and all(isinstance(v, dict) and 'isa' in v for v in value.values()):
            rows = ['{']
            for kind in sorted({v['isa'] for v in value.values()}):
                rows.append('/* Begin '+kind+' section */')
                rows.extend(pad+'\t'+key+' = '+openstep(obj, depth+1)+';'
                            for key, obj in value.items() if obj['isa']==kind)
                rows.append('/* End '+kind+' section */')
            return '\n'.join(rows)+'\n'+pad+'}'
        rows = [openstep(k)+' = '+openstep(v, depth+1)+';' for k, v in value.items()]
        return '{\n'+''.join(pad+'\t'+row+'\n' for row in rows)+pad+'}'
    if isinstance(value, list):
        return '('+''.join(openstep(v)+', ' for v in value)+')'
    return value if re.fullmatch('[a-zA-Z0-9_.]+', value) else json.dumps(value)


def project(build_number):
    files, objects, products, targets, styles = {}, {}, [], [], {}

    def add(kind, **properties):
        ident = f'A{len(objects)+1:023X}'
        objects[ident] = dict(isa=kind, **properties)
        return ident

    def ref(path, filetype, tree='<group>'):
        return add('PBXFileReference', path=path, lastKnownFileType=filetype, sourceTree=tree)

    def group(title, members):
        return add('PBXGroup', name=title, children=members, sourceTree='<group>')

    def configurations(settings):
        configs = []
        for mode in ('Debug', 'Release'):
            options = dict(settings)
            if 'SDKROOT' not in settings:
                options['GCC_OPTIMIZATION_LEVEL'] = '0' if mode == 'Debug' else 's'
                options['DEBUG_INFORMATION_FORMAT'] = 'dwarf' if mode == 'Debug' else 'dwarf-with-dsym'
                options['ONLY_ACTIVE_ARCH'] = 'YES' if mode == 'Debug' else 'NO'
            configs.append(add('XCBuildConfiguration', name=mode, buildSettings=options))
        return add('XCConfigurationList', buildConfigurations=configs, defaultConfigurationIsVisible='0',
                   defaultConfigurationName='Release')

    def phase(kind, items):
        entries = [add('PBXBuildFile', fileRef=item) for item in items]
        return add('PBX'+kind+'BuildPhase', buildActionMask='2147483647', files=entries,
                   runOnlyForDeploymentPostprocessing='0')

    app = ref('Sunskim.m', 'sourcecode.c.objc')
    code = group('Source', [app, ref('Request.h', 'sourcecode.c.h')])
    # A folder reference preserves the subdirectories used by the URL handler.
    common = [ref('Site', 'folder'), ref('Controller.js', 'sourcecode.javascript'),
              ref('Catalog.plist', 'text.plist.xml')]
    icons = {'ios': ref('Assets.xcassets', 'folder.assetcatalog'), 'macos': ref('Sunskim.icns', 'image.icns')}
    assets = group('Game', common+list(icons.values()))
    sandbox = 'Mac.entitlements'
    info = {'ios': 'iOS-Info.plist', 'macos': 'Mac-Info.plist'}
    metadata = group('Configuration', [ref(v, 'text.plist.xml') for v in info.values()]
                     +[ref(sandbox, 'text.plist.entitlements')])
    libs = {name: ref('System/Library/Frameworks/'+name+'.framework', 'wrapper.framework', 'SDKROOT')
            for name in sorted(set(frameworks('ios')+frameworks('macos')))}
    defaults = configurations(dict(CLANG_ENABLE_MODULES='YES', CLANG_ENABLE_OBJC_ARC='YES',
                                   GCC_C_LANGUAGE_STANDARD='gnu17', OTHER_CFLAGS=['$(inherited)', '-fblocks'],
                                   MARKETING_VERSION=VERSION, CURRENT_PROJECT_VERSION=build_number))
    for platform, name in TARGETS.items():
        ios = platform == 'ios'
        settings = dict(PRODUCT_NAME='SUNSKIM', PRODUCT_BUNDLE_IDENTIFIER='com.nearbycoder.sunskim',
                        GENERATE_INFOPLIST_FILE='NO', INFOPLIST_FILE=info[platform],
                        SDKROOT='iphoneos' if ios else 'macosx',
                        GCC_PREPROCESSOR_DEFINITIONS=['$(inherited)', 'SK_PORTABLE=0', 'SK_IOS='+str(int(ios))])
        if ios:
            settings.update(IPHONEOS_DEPLOYMENT_TARGET=MIN_OS[platform], TARGETED_DEVICE_FAMILY='1,2',
                            CODE_SIGN_STYLE='Automatic', SUPPORTED_PLATFORMS='iphoneos iphonesimulator',
                            SUPPORTS_MACCATALYST='NO', ASSETCATALOG_COMPILER_APPICON_NAME='AppIcon')
        else:
            settings.update(MACOSX_DEPLOYMENT_TARGET=MIN_OS[platform], CODE_SIGN_STYLE='Manual',
                            CODE_SIGN_IDENTITY='-', CODE_SIGN_ENTITLEMENTS=sandbox, SUPPORTED_PLATFORMS='macosx')
        product = add('PBXFileReference', explicitFileType='wrapper.application', includeInIndex='0',
                      path='SUNSKIM.app', sourceTree='BUILT_PRODUCTS_DIR')
        products.append(product)
        phases = [phase('Sources', [app]), phase('Frameworks', [libs[f] for f in frameworks(platform)]),
                  phase('Resources', common+[icons[platform]])]
        target = add('PBXNativeTarget', name=name, productName='SUNSKIM', productReference=product,
                     productType='com.apple.product-type.application', buildConfigurationList=configurations(settings),
                     buildPhases=phases, dependencies=[], buildRules=[])
        targets.append(target)
        styles[target] = dict(ProvisioningStyle=settings['CODE_SIGN_STYLE'])
        files['SUNSKIM.xcodeproj/xcshareddata/xcschemes/'+name+'.xcscheme'] = scheme(target, name)
    output = group('Products', products)
    main = add('PBXGroup', children=[code, assets, metadata, group('Frameworks', list(libs.values())), output,
                                    ref('Start here.txt', 'text')], sourceTree='<group>')
    root = add('PBXProject', attributes=dict(LastUpgradeCheck='1600', TargetAttributes=styles),
               buildConfigurationList=defaults, compatibilityVersion='Xcode 14.0', developmentRegion='en',
               knownRegions=['en', 'Base'], hasScannedForEncodings='0', mainGroup=main, productRefGroup=output,
               projectDirPath='', projectRoot='', targets=targets)
    body = dict(archiveVersion='1', classes={}, objectVersion='56', objects=objects, rootObject=root)
    files['SUNSKIM.xcodeproj/project.pbxproj'] = ('// !$*UTF8*$!\n'+openstep(body)+'\n').encode()
    return files


def source_files(archives, inventory):
    """Accept only inventoried downloads. Copy resources without their signatures or binaries."""
    sources = {}
    common, build_no = None, None
    for platform, key in [('ios', 'ios'), ('macos', 'mac')]:
        name = FILES[key]
        data = archives[name]
        require(inventory[name] == dict(bytes=len(data), sha256=sha256(data).hexdigest()),
                'Cannot build Xcode project from an unverified '+name)
        with ZipFile(BytesIO(data)) as archive:
            base = 'Payload/SUNSKIM.app/' if platform == 'ios' else 'SUNSKIM.app/Contents/'
            resources = base if platform == 'ios' else base+'Resources/'
            info = plistlib.loads(archive.read(base+'Info.plist'))
            require(info['CFBundleShortVersionString'] == VERSION, 'Wrong Apple marketing version')
            build_no = build_no or info['CFBundleVersion']
            require(build_no == info['CFBundleVersion'], 'Mismatched Apple build numbers')
            shared = {n[len(resources):]: archive.read(n) for n in archive.namelist()
                      if n.startswith(resources+'Site/') or n in {resources+'Catalog.plist', resources+'Controller.js'}}
            catalog = plistlib.loads(shared['Catalog.plist'])
            require(set(shared) == {'Site'+key for key in catalog} | {'Catalog.plist', 'Controller.js'}
                    and all(key == '/'+entry[0] for key, entry in catalog.items())
                    and '/play/index.html' in catalog and '/play/game.js' in catalog, 'Incorrect resource catalog')
            require(common is None or common == shared, 'The iOS and macOS games differ')
            common = shared
            for k in ('CFBundleSupportedPlatforms', 'UIDeviceFamily', 'MinimumOSVersion', 'LSMinimumSystemVersion',
                      'UIRequiredDeviceCapabilities', 'CFBundleIcons', 'CFBundleIcons~ipad'):
                info.pop(k, None)
            info.update(CFBundleIdentifier='$(PRODUCT_BUNDLE_IDENTIFIER)', CFBundleExecutable='$(EXECUTABLE_NAME)',
                        CFBundleName='$(PRODUCT_NAME)', CFBundleVersion='$(CURRENT_PROJECT_VERSION)',
                        CFBundleShortVersionString='$(MARKETING_VERSION)')
            if platform == 'macos':
                sources['Sunskim.icns'] = archive.read(resources+'Sunskim.icns')
                sources['Mac-Info.plist'] = plistlib.dumps(info)
                sources['Mac.entitlements'] = plistlib.dumps(MAC_SANDBOX)
            else:
                sources['iOS-Info.plist'] = plistlib.dumps(info)
    sources.update(common)
    sources.update(project(build_no))
    for name in SOURCES:
        if name != 'AppIcon1024.png':
            sources[name] = (HERE/name).read_text('utf8').encode('utf8')
    assets = 'Assets.xcassets/'
    icon = assets+'AppIcon.appiconset/'
    metadata = dict(info=dict(author='xcode', version=1))
    sources[assets+'Contents.json'] = (json.dumps(metadata, indent=2)+'\n').encode()
    metadata['images'] = [dict(filename='AppIcon1024.png', idiom='universal', platform='ios', size='1024x1024')]
    sources[icon+'Contents.json'] = (json.dumps(metadata, indent=2)+'\n').encode()
    sources[icon+'AppIcon1024.png'] = (HERE/'AppIcon1024.png').read_bytes()
    check_names(sources)
    return sources


def files(archives, inventory):
    """Use fixed metadata and store already-compressed assets without a zlib dependency."""
    source = source_files(archives, inventory)
    out = BytesIO()
    with ZipFile(out, 'w') as bundle:
        for name, body in sorted(source.items()):
            entry = ZipInfo('SUNSKIM/'+name, (2026, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = (stat.S_IFREG | 0o644) << 16
            bundle.writestr(entry, body)
    data = out.getvalue()
    checksum = (sha256(data).hexdigest()+'  '+NAME+'\n').encode('ascii')
    return {NAME:data, CHECKSUM:checksum}


def from_folder(folder):
    return files({FILES[k]:(folder/FILES[k]).read_bytes() for k in ('mac','ios')}, published_files())


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, help='New directory in BuildLogs')
    parser.add_argument('--downloads', type=Path, default=DEST)
    args = parser.parse_args()
    folder = args.output.resolve()
    require(folder.is_relative_to(ROOT/'BuildLogs'), 'Stage inside BuildLogs')
    kit = from_folder(args.downloads)
    folder.mkdir(parents=True, exist_ok=False)
    for name, data in kit.items():
        (folder/name).write_bytes(data)
    print(len(kit[NAME]), 'bytes', kit[CHECKSUM].decode().strip())
