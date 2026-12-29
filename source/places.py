# Keeps the European towns from cities.json (GeoNames, CC BY 4.0) in geo/places.txt, for depth.py
import json,sys
with open('geo/places.txt','w') as f:
    for c in json.load(open(sys.argv[1])):
        if 33<float(c['lat'])<72 and -26<float(c['lng'])<53:f.write(f"{c['country']}|{c['name']}|{float(c['lat']):.4f}|{float(c['lng']):.4f}\n")
