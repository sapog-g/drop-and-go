"""Build the portable version without npm dependencies."""
from pathlib import Path
from base64 import b64encode
import re
def read(name):
    return Path(name).read_text()
css = re.sub(r'url\((G\d+.ttf)\)',lambda m:'url(data:font/ttf;base64,'+b64encode(Path(m[1]).read_bytes()).decode()+')',read('style.css'))
html = read('index.html').replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
html = re.sub(r'<script src="(.*?\.js)"></script>',lambda m:'<script>'+read(m[1]).replace('</script','<\\/script')+'</script>',html)
box=Path('../box/DropBox.html')
if box.exists():html=html.replace('BOX_CONTENT',b64encode(box.read_bytes()).decode())
Path('Intelligence.html').write_text(html)
