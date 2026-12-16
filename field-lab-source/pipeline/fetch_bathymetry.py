"""Download the EMODnet bathymetry crop for the Field Lab (G3).
Usage: python3 -I pipeline/fetch_bathymetry.py <out.tif>
Source: EMODnet Bathymetry WCS, coverage emodnet__mean (CC BY 4.0). WGS84 (EPSG:4326), PixelIsArea, 1/16 arc-minute grid.
"""
import sys, hashlib, urllib.request
URL = ("https://ows.emodnet-bathymetry.eu/wcs?service=WCS&version=2.0.1&request=GetCoverage"
       "&CoverageId=emodnet__mean&format=image/tiff&subset=Lat(58.40,58.49)&subset=Long(1.80,1.98)")
data = urllib.request.urlopen(URL, timeout=60).read()
open(sys.argv[1], "wb").write(data)
print(len(data), "bytes sha256", hashlib.sha256(data).hexdigest())
