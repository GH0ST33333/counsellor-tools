# Builds data/programmes.json and data/programmes.csv from hub/data/universities.json.
# Run from the repo root: python3 scripts/build_programmes.py hub/data/universities.json data/programmes.json data/programmes.csv
import json, re, sys, csv
hub = json.load(open(sys.argv[1])); out_json, out_csv = sys.argv[2], sys.argv[3]
PITCH = {
 'amity-university':"Biggest online brand on our list, with 24-month no-cost EMI",
 'lovely-professional-university':"Big brand at a mid-range fee, with 24-month no-cost EMI",
 'gla-university':"A plain, recognised degree at a low fee, with weekend live classes",
 'o-p-jindal-global-university':"Institution of Eminence brand, with niche specialisations",
 'nmims':"The NMIMS name at a mid-range fee, with live or recorded classes",
 'chandigarh-university':"Industry add-ons and niche specialisations few others offer",
 'vivekananda-global-university-vgu':"One of the lowest fees for a recognised online degree",
 'uttaranchal-university':"Low fee you can pay once, with the exam fee already included",
 'amrita-vishwa-vidyapeetham':"A NIRF top-10 university at a mid-range fee",
 'alliance-university':"Known Bengaluru university with a clear, written refund policy",
 'dy-patil-university-pune':"Mid-range fee, with niche specialisations few others offer",
 'manipal-university-jaipur':"Known Manipal brand at a mid-range fee, with a clean exam process",
 'shoolini-university':"Low fee, with a major plus a minor from 16 areas",
 'sikkim-manipal-university':"The Manipal name on a budget, with weekend live classes",
 'parul-university':"Low one-time fee, with niche specialisations",
 'christ-university':"The CHRIST name at a low fee, with weekend live classes",
 'jaypee-institute-of-information-technology-jiit':"Known Noida brand with one simple fee, exams included",
 'bennett-university':"Times Group-backed brand with one flat, simple fee",
 'galgotias-university':"One of the lowest fees for a recognised online degree in NCR",
 'vit-vellore':"The VIT name, taught by VIT's own faculty",
}
OVERRIDE = {
 'o-p-jindal-global-university|MBA, 7 specs (upGrad)': (16251, 12),
 'o-p-jindal-global-university|BBA, 4 specs': (0, 0),
 'o-p-jindal-global-university|MBA Business & Law (upGrad)': (0, 0),
}
COURSES = [('BBA + MBA','BBA + MBA'),('BCom + MBA','BCOM + MBA'),('BCA + MCA','BCA + MCA'),('MBA','MBA'),('MCA','MCA'),('MSc','M.SC'),('MCom','M.COM'),('MSW','MSW'),('MA','MA'),('BBA','BBA'),('BCA','BCA'),('BCom','B.COM'),('BA','BA'),('Diploma','DIPLOMA'),('Certificate','CERTIFICATE')]
GENERIC = re.compile(r'\((?:[^)]*\b(?:all|specs?|standard|incl|single or dual|majors|baskets|any|dual major|no PAP|3-year exit|new)\b[^)]*)\)|\(\d+ electives\)|\(General\)|,\s*\d+\s*specs\b', re.I)
def course(label):
    for k,c in COURSES:
        if re.match(re.escape(k)+r'(\b|\s|$|,|\()', label): return k,c
    return '', ''
def emi(alt):
    if not alt: return 0,0
    alt = re.sub(r'Annual or EMI route Rs [\d,]+;?', '', alt)
    if re.search(r'\(\d+/\d+', alt): return (int(re.search(r'EMI[^.;]*?Rs\s?([\d,]+)', alt).group(1).replace(',','')) if re.search(r'EMI[^.;]*?Rs\s?([\d,]+)', alt) else 0), 0
    m = re.search(r'EMI[^.;]*?Rs\s?([\d,]+)', alt, re.I) or re.search(r'EMI\s+\d+\s*x\s*Rs\s?([\d,]+)', alt, re.I)
    if not m: return 0,0
    amt = int(m.group(1).replace(',',''))
    seg = alt[m.start():m.start()+90]
    n = re.search(r'EMI\s+(\d+)\s*x', seg, re.I) or re.search(r'x\s*(\d+)\b(?!,)', seg) or re.search(r'(\d+)\s*months', seg) or re.search(r'\((\d+)/', seg)
    months = int(n.group(1)) if n else 0
    if months > 60 or months < 3: months = 0
    return amt, months
def nirf(x):
    x = (x or '').strip()
    if not x: return ''
    if re.fullmatch(r'\d+', x): return 'NIRF '+x
    x = re.sub(r'\s*-\s*', '-', x).replace(' Above','+').replace('Above','+')
    return 'NIRF band '+x
rows = []
for r in hub:
    naac = (r.get('naac') or '').replace(' ','')
    appr = ' · '.join(p for p in [('NAAC '+naac) if naac else '', nirf(r.get('nirf'))] if p)
    for f in r.get('fees', []):
        lab = f['p'].strip(); k, c = course(lab)
        if not k or not f.get('list'): continue
        if any(w in lab.lower() for w in ['waiver']): continue
        disp = GENERIC.sub('', lab).strip()
        disp = re.sub(r'\s+', ' ', disp).strip(' ,')
        generic = disp == k
        e, m = emi(f.get('alt',''))
        rid = r['id']+'|'+lab
        if rid in OVERRIDE: e, m = OVERRIDE[rid]
        after = f.get('after') or 0
        rows.append({
          'id': (r['id']+'-'+re.sub(r'[^a-z0-9]+','-',lab.lower())).strip('-')[:90],
          'n': r['name'], 'prio': 1 if r.get('priority') else 0, 'c': c, 'k': k,
          'p': 'Online '+disp, 'g': 1 if generic else 0, 'label': lab,
          't': f['list'], 'otp': after if after and after < f['list'] else 0,
          's': f.get('sem') or 0, 'y': f.get('year') or 0, 'e': e, 'm': m,
          'a': appr, 'f': PITCH.get(r['id'], ''), 'note': f.get('alt',''), 'checked': r.get('updated','')})
json.dump(rows, open(out_json,'w'), ensure_ascii=False, indent=0)
cols = [('university','n'),('priority','prio'),('course','k'),('programme_on_pdf','p'),('fits_any_specialisation','g'),('dropdown_label','label'),('total_fee','t'),('one_time_fee','otp'),('per_semester','s'),('per_year','y'),('emi_per_month','e'),('emi_months','m'),('approvals','a'),('why_it_fits','f'),('counsellor_note','note'),('checked_on','checked')]
with open(out_csv,'w',newline='') as fh:
    w = csv.writer(fh); w.writerow([c for c,_ in cols])
    for x in rows: w.writerow([x[k] for _,k in cols])
print(len(rows))
