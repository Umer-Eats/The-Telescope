"""Register metadata for the ImageGen-created atlas expansion.

Run from the repository root. These are artistic illustrations,
not downloaded photographs. Source pages document identity and morphology.
"""
import json
from pathlib import Path


specs = [
 ('triangulum', 'm33', 'Triangulum Galaxy (M33)', 'galaxy', 'spiral', 'A nearby spiral galaxy with many regions where young stars illuminate gas.', 'https://esahubble.org/news/heic1901/'),
 ('triangulum', 'ngc-604', 'NGC 604', 'nebula', 'cavity', 'A giant star-forming nebula within the Triangulum Galaxy.', 'https://esahubble.org/news/heic1901/'),
 ('triangulum', 'ngc-595', 'NGC 595', 'nebula', 'cloud', 'A diffuse star-forming nebula in the Triangulum Galaxy.', 'https://esahubble.org/news/heic1901/'),
 ('smc', 'smc-wide', 'Small Magellanic Cloud', 'galaxy', 'irregular', 'An irregular satellite galaxy of the Milky Way with scattered stellar nurseries.', 'https://science.nasa.gov/asset/hubble/infant-stars-in-the-small-magellanic-cloud/'),
 ('smc', 'ngc-346', 'NGC 346', 'nebula', 'arc', 'A young stellar nursery surrounded by gas in the Small Magellanic Cloud.', 'https://science.nasa.gov/asset/hubble/infant-stars-in-the-small-magellanic-cloud/'),
 ('smc', 'ngc-602', 'NGC 602', 'nebula', 'cavity', 'A young star cluster and surrounding gas in the outskirts of the Small Magellanic Cloud.', 'https://science.nasa.gov/asset/hubble/star-cluster-ngc-602/'),
 ('whirlpool', 'm51', 'Whirlpool Galaxy (M51)', 'galaxy', 'spiral', 'NGC 5194 has conspicuous spiral arms rich in young stars and glowing gas.', 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-51/'),
 ('whirlpool', 'm51-core', 'M51 central region', 'cluster', 'core', 'Older stars create the bright central region of the Whirlpool Galaxy.', 'https://science.nasa.gov/asset/hubble/out-of-this-whirl-the-whirlpool-galaxy-m51-and-companion-galaxy/'),
 ('whirlpool', 'm51-arms', 'M51 spiral-arm star fields', 'galaxy', 'arms', 'Young star groups and gas trace the sweeping spiral arms of M51.', 'https://science.nasa.gov/asset/hubble/out-of-this-whirl-the-whirlpool-galaxy-m51-and-companion-galaxy/'),
 ('pinwheel', 'm101', 'Pinwheel Galaxy (M101)', 'galaxy', 'spiral', 'A face-on spiral galaxy whose arms contain large ionised-gas regions.', 'https://iopscience.iop.org/article/10.1086/426538/pdf'),
 ('pinwheel', 'ngc-5461', 'NGC 5461', 'nebula', 'cloud', 'A giant ionised-hydrogen region belonging to the Pinwheel Galaxy.', 'https://iopscience.iop.org/article/10.1086/426538/pdf'),
 ('pinwheel', 'ngc-5471', 'NGC 5471', 'nebula', 'knots', 'A bright complex of star formation in the outer part of M101.', 'https://iopscience.iop.org/article/10.1086/426538/pdf'),
 ('bodes', 'm81', "Bode's Galaxy (M81)", 'galaxy', 'spiral', 'A spiral galaxy with a bright central bulge and distinct arms.', 'https://science.nasa.gov/asset/hubble/detailed-images-of-spiral-galaxy-m81/'),
 ('bodes', 'm81-core', 'M81 bulge and nucleus', 'cluster', 'core', 'A concentration of stars surrounds the nucleus of M81, threaded by fine dust lanes.', 'https://science.nasa.gov/asset/hubble/detailed-images-of-spiral-galaxy-m81/'),
 ('bodes', 'm81-arms', 'M81 star-forming arms', 'galaxy', 'arms', 'M81 contains areas of new star formation along its spiral arms.', 'https://science.nasa.gov/asset/hubble/detailed-images-of-spiral-galaxy-m81/'),
 ('cigar', 'm82', 'Cigar Galaxy (M82)', 'galaxy', 'edge', 'A galaxy seen nearly edge-on, with intense star formation near its centre.', 'https://science.nasa.gov/missions/webb/nasas-webb-pinpoints-millions-of-stars-within-cigar-galaxy/'),
 ('cigar', 'm82-core', 'M82 starburst core', 'cluster', 'starburst', 'Dense central star formation supplies energy to the galaxy-wide wind.', 'https://science.nasa.gov/missions/xrism/nasa-jaxas-xrism-telescope-clocks-hot-wind-of-galaxy-m82/'),
 ('cigar', 'm82-wind', 'M82 galactic wind', 'nebula', 'wind', 'Gas flows away from the starburst region in a large-scale galactic outflow.', 'https://science.nasa.gov/missions/xrism/nasa-jaxas-xrism-telescope-clocks-hot-wind-of-galaxy-m82/'),
 ('sombrero', 'm104', 'Sombrero Galaxy (M104)', 'galaxy', 'sombrero', 'A nearly edge-on galaxy with a bright bulge and a dark encircling dust lane.', 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-104/'),
 ('sombrero', 'm104-dust', 'M104 dust ring', 'nebula', 'dust', 'The dust-rich disc is seen in silhouette against the Sombrero Galaxy bulge.', 'https://science.nasa.gov/asset/hubble/sombrero-galaxy/'),
 ('sombrero', 'm104-bulge', 'M104 central bulge', 'cluster', 'core', 'A broad, luminous central population of stars gives M104 its distinctive profile.', 'https://science.nasa.gov/asset/hubble/sombrero-galaxy/'),
 ('centaurus-a', 'ngc-5128', 'Centaurus A (NGC 5128)', 'galaxy', 'elliptical', 'An active galaxy with a prominent band of dust across its stellar body.', 'https://www.chandra.cfa.harvard.edu/photo/2023/cena/index.html'),
 ('centaurus-a', 'cena-dust', 'Centaurus A dust lane', 'nebula', 'dust', 'A dark, structured band of dust crosses the bright body of Centaurus A.', 'https://www.chandra.cfa.harvard.edu/photo/2023/cena/index.html'),
 ('centaurus-a', 'cena-jet', 'Centaurus A jet', 'nebula', 'jet', 'A jet powered by the active galactic nucleus extends away from the centre.', 'https://www.chandra.cfa.harvard.edu/photo/2023/cena/index.html'),
 ('milky-way', 'proxima-b', 'Proxima Centauri b', 'rocky', 'planet', 'A confirmed exoplanet orbiting Proxima Centauri in the Milky Way. Its surface and atmosphere have not been imaged.', 'https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/'),
 ('whirlpool', 'm51-uls-1b', 'M51-ULS-1b (unconfirmed candidate)', 'planet-candidate', 'candidate', 'An X-ray transit in the Whirlpool Galaxy may indicate a planet. The planetary interpretation remains unconfirmed; the artwork is an artist concept.', 'https://science.nasa.gov/universe/exoplanets/exoplanet-discoveries/first-evidence-of-a-planet-identified-beyond-our-galaxy/'),
 ('sombrero', 'm104-clusters', 'M104 globular-cluster halo', 'cluster', 'halo', 'Old globular star clusters populate the extended halo of the Sombrero Galaxy.', 'https://science.nasa.gov/wp-content/uploads/2023/07/hubble-litho-m104-sombrero-galaxy.pdf'),
]

catalog_path=Path('src/game/formations.json')
catalog=json.loads(catalog_path.read_text(encoding='utf-8'))
new_ids={s[1] for s in specs}
catalog=[f for f in catalog if f['id'] not in new_ids]
for index,(host,identity,name,kind,shape,blurb,source) in enumerate(specs):
    sheet,slot=7+index//9,index%9
    catalog.append(dict(id=identity,name=name,galaxyId=host,kind=kind,blurb=blurb,
        appearance=shape,sourceUrl=source,colorBasis='artist-concept' if shape in ('planet','candidate','jet') else 'optical-interpretation',
        colorNote='Artist concept: appearance, surface and atmosphere have not been directly imaged. The M51 interpretation is unconfirmed; this picture is not evidence of a detected surface or composition.' if shape in ('planet','candidate') else 'Original ImageGen pixel illustration. Warm starlight, blue young stars and pink emitting gas are approximate optical cues; geometry and motion are stylised. The jet is an illustrative high-energy feature, not a naked-eye view.' if shape=='jet' else 'Original ImageGen pixel illustration using approximate optical starlight and gas-emission colors. Geometry, scale and motion are stylised; this is not a photograph.',
        sprite=dict(sheet=sheet,slot=slot)))
catalog_path.write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'{len(catalog)} catalog entries registered; artwork comes from built-in ImageGen.')
