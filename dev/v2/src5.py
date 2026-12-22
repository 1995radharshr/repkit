import sys
s=open('./src.prev.html').read()
css=open('./graphite.css').read()
def rep(a,b):
    global s
    if a not in s: sys.exit('NF '+a[:80])
    s=s.replace(a,b,1)
rep('<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&display=swap" rel="stylesheet">','')
rep('<title>RepKit</title>','<title>RepKit</title>\n<meta name="theme-color" content="#0E0F11">')
rep('</style>',css+'</style>')
rep('<meta name="theme-color" content="#0E0F11">','<meta name="theme-color" content="#0E0F11">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="RepKit">\n<meta name="mobile-web-app-capable" content="yes">')
rep('Home</a>','Today</a>')
rep('Profile</a>','Progress</a>')
rep('<div class="toast" id="toast">','<div class="pbpop" id="pbpop" data-act="pbclose" role="status" aria-live="polite"></div>\n<div class="toast" id="toast">')
rep(' <button data-act="stype" data-k=""><b class="sn">1</b>Normal set</button>',' <button data-act="sfix"><b class="sn">✎</b>Change numbers <span class="mute">puts this set back to edit</span></button>\n <button data-act="stype" data-k=""><b class="sn">1</b>Normal set</button>')
rep('<svg class="logo"','<svg class="logo" style="display:none"')
open('./src.html','w').write(s);print('ok')
