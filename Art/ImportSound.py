import unreal as u
from pathlib import Path
source=Path(__file__).resolve().parents[1]/'Sunskim'/'SourceArt'/'Mix'
destination='/Game/Art/Sound'
u.EditorAssetLibrary.make_directory(destination)
tasks=[]
for path in source.glob('*.wav'):
    task=u.AssetImportTask()
    for name,value in dict(automated=True, save=True, filename=str(path), destination_path=destination, replace_existing=True).items():
        task.set_editor_property(name,value)
    tasks.append(task)
u.AssetToolsHelpers.get_asset_tools().import_asset_tasks(tasks)
for path in source.glob('*.wav'):
    wave=u.EditorAssetLibrary.load_asset(destination+'/'+path.stem)
    wave.set_editor_property('looping',path.stem in ('Starwake','Motor','Brush'))
    if path.stem in ('Starwake','Brush','Motor'):
        wave.set_editor_property('virtualization_mode',u.VirtualizationMode.PLAY_WHEN_SILENT)
    wave.set_editor_property('sound_group',u.SoundGroup.SOUNDGROUP_MUSIC if path.stem=='Starwake' else u.SoundGroup.SOUNDGROUP_EFFECTS)
    u.EditorAssetLibrary.save_loaded_asset(wave,False)
    u.log('SUNSKIM SOUND '+path.stem)
