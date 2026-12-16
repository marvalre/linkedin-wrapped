node build.cjs && pdftoppm -scale-to 300 -png Marcelo-Wrapped.pdf private/card && python3 - <<'PY'
from PIL import Image
import glob
out=Image.new('RGB',(1220,610))
for i,f in enumerate(sorted(glob.glob('private/card-*.png'))): out.paste(Image.open(f),((i%5)*244,(i//5)*305))
out.save('private/preview.png')
PY
