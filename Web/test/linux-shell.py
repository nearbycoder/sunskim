"""Test-only Firefox and GTK 3 WebKit launchers for a private Linux X display.

Called by offline-play.py. The caller supplies an empty temporary profile
and a loopback server. All test settings and web data live under that profile.
"""
import ctypes as c
import os
from pathlib import Path
import sys
from urllib.parse import urlsplit


def webkit(url):
    # The installed GTK and WebKit runtimes suffice. No development headers
    # or system Python introspection modules are required.
    ptr, integer = c.c_void_p, c.c_int
    gtk = c.CDLL('libgtk-3.so.0')
    wk = c.CDLL('libwebkit2gtk-4.1.so.0')

    def bind(lib, name, result, *args):
        fn = getattr(lib,name)
        fn.argtypes = args
        fn.restype = result
        return fn

    libc = c.CDLL(None)
    bind(libc,'setbuf',None,ptr,ptr)(ptr.in_dll(libc,'stdout'),None)
    version = '.'.join(str(bind(wk,'webkit_get_'+key+'_version',integer)())
                       for key in ('major','minor','micro'))
    print('SUNTEST CHECKPOINT WebKitGTK '+version,flush=True)
    if not bind(gtk,'gtk_init_check',integer,ptr,ptr)(None,None):
        raise SystemExit('No test display')
    window = bind(gtk,'gtk_window_new',ptr,integer)(0)
    view = bind(wk,'webkit_web_view_new',ptr)()
    settings = bind(wk,'webkit_web_view_get_settings',ptr,ptr)(view)
    for prop in ('enable_javascript','enable_webgl','enable_webaudio',
                 'enable_write_console_messages_to_stdout','hardware_acceleration_policy'):
        bind(wk,'webkit_settings_set_'+prop,None,ptr,integer)(settings,1)
    bind(wk,'webkit_web_view_set_is_muted',None,ptr,integer)(view,1)
    bind(gtk,'gtk_window_set_default_size',None,ptr,integer,integer)(window,890,600)
    bind(gtk,'gtk_container_add',None,ptr,ptr)(window,view)
    bind(gtk,'gtk_widget_show_all',None,ptr)(window)
    bind(wk,'webkit_web_view_load_uri',None,ptr,c.c_char_p)(view,url.encode('ascii'))
    bind(gtk,'gtk_main',None)()


def firefox(executable, profile, url):
    (profile/'user.js').write_text("""
user_pref("devtools.console.stdout.content",true);
user_pref("browser.aboutwelcome.enabled",false);
user_pref("browser.shell.checkDefaultBrowser",false);
user_pref("browser.startup.homepage_override.mstone","ignore");
user_pref("browser.startup.page",0);
user_pref("datareporting.policy.dataSubmissionEnabled",false);
user_pref("browser.newtabpage.enabled",false);
user_pref("media.volume_scale","0.0");
""", encoding='utf-8')
    os.environ['MOZ_ENABLE_WAYLAND'] = '0'
    os.execv(executable,[executable,'--no-remote','--new-instance','--profile',str(profile),url])


if __name__=='__main__':
    mode, directory, url, *shell = sys.argv[1:]
    parts = urlsplit(url)
    if parts.scheme!='http' or parts.hostname!='127.0.0.1' or not parts.port or parts.path!='/fixture':
        raise SystemExit('Expected the local test fixture')
    profile = Path(directory).resolve()
    profile.mkdir(mode=0o700)
    for key,child in [('HOME','home'),('XDG_DATA_HOME','share'),('XDG_CACHE_HOME','cache'),
                      ('XDG_CONFIG_HOME','config')]:
        (profile/child).mkdir(mode=0o700)
        os.environ[key] = str(profile/child)
    if mode=='webkitgtk':
        webkit(url)
    elif mode=='firefox':
        firefox(shell[0],profile,url)
    else:
        raise SystemExit('Unknown test engine')
