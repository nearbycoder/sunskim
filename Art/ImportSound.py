import unreal as u
from pathlib import Path
source=Path(__file__).resolve().parents[1]/'Sunskim'/'SourceArt'/'Mix'
destination='/Game/Art/Sound'
u.EditorAssetLibrary.make_directory(destination)
music={'Starwake','Driftglass','Railglow','Umbra'}
only_new='-NewScoreOnly' in u.SystemLibrary.get_command_line()
paths=[p for p in sorted(source.glob('*.wav')) if not only_new or p.stem in music-{'Starwake'}]
if only_new and {p.stem for p in paths} != music-{'Starwake'}:
    raise RuntimeError('Run Art/Score.py to prepare all three new cues.')
tasks=[]
for path in paths:
    task=u.AssetImportTask()
    for name,value in dict(automated=True, save=True, filename=str(path), destination_path=destination, replace_existing=True).items():
        task.set_editor_property(name,value)
    tasks.append(task)
u.AssetToolsHelpers.get_asset_tools().import_asset_tasks(tasks)
for path in paths:
    wave=u.EditorAssetLibrary.load_asset(destination+'/'+path.stem)
    if not wave:
        raise RuntimeError('Missing sound asset ' + path.stem)
    wave.set_editor_property('looping',path.stem in ('Motor','Brush'))
    if path.stem in music or path.stem in ('Brush','Motor'):
        wave.set_editor_property('virtualization_mode',u.VirtualizationMode.PLAY_WHEN_SILENT)
    wave.set_editor_property('sound_group',u.SoundGroup.SOUNDGROUP_MUSIC if path.stem in music else u.SoundGroup.SOUNDGROUP_EFFECTS)
    if not u.EditorAssetLibrary.save_loaded_asset(wave,False):
        raise RuntimeError('Could not save ' + path.stem)
    u.log('SUNSKIM SOUND '+path.stem)
if only_new:
    # Preserve the existing source and compression settings. The score
    # player now schedules the first piece as a single performance, too.
    first=u.EditorAssetLibrary.load_asset(destination+'/Starwake')
    if first.get_editor_property('looping'):
        first.set_editor_property('looping',False)
        if not u.EditorAssetLibrary.save_loaded_asset(first,False):
            raise RuntimeError('Could not make Starwake play once')
