# bundles chapter one into one html file (for publishing as a single page). usage: python3 ch1/build.py out.html
import sys, os
here = os.path.dirname(os.path.abspath(__file__))
files = ['../src/chalk.js', '../src/sound.js', '../src/cast.js', 'people.js', 'world.js', 'audio.js', 'traces.js', 'story.js', 'main.js']
js = '\n'.join(open(os.path.join(here, f)).read().replace("'use strict';", '') for f in files)
html = open(os.path.join(here, 'index.html')).read()
head = html[html.index('<title>'):html.index('</head>')]
body = html[html.index('<body>') + 6:html.index('<script')]
out = head + '<meta name="claude:viewport-fit-sides" content="cover">\n' + body + '<script>\n"use strict";\n' + js + '\n</script>\n'
open(sys.argv[1], 'w').write(out)
print(len(out))
