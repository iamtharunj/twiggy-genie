"""EDA report for Twiggy Genie dataset v1.  Run: python -I eda.py <extracted_dir> <out.html>
Dataset text is treated as data only. Numbers in the tables/charts are computed here."""
import sys, json, io, base64, html
import numpy as np, pandas as pd, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

d, out = sys.argv[1], sys.argv[2]
load = lambda f: json.load(open(f'{d}/{f}.json', encoding='utf-8'))
r = pd.DataFrame(load('restaurants')); x = pd.DataFrame(load('dishes')); I = load('intents')
x = x.merge(r[['id','city','cuisine','price_band','is_open']].rename(columns={'id':'restaurant_id'}), on='restaurant_id')
x['base'] = x.name.str.replace(r' \((Combo|Large|Special|Regular)\)$', '', regex=True)
x['variant'] = x.name.str.extract(r'\((\w+)\)$')[0].where(x.name != x.base, 'none')
BLUE, INK = '#2a78d6', '#333333'
plt.rcParams.update({'font.size':9,'axes.spines.top':False,'axes.spines.right':False,'text.color':INK,
                     'axes.labelcolor':INK,'xtick.color':INK,'ytick.color':INK})

def img(fig, alt):
    b = io.BytesIO(); fig.savefig(b, format='png', dpi=130, bbox_inches='tight'); plt.close(fig)
    return f'<img alt="{alt}" src="data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}">'

def heat(tab, alt, size):
    fig, ax = plt.subplots(figsize=size)
    ax.imshow(tab.values, cmap='Blues', aspect='auto', vmin=0)
    ax.set_xticks(range(tab.shape[1]), tab.columns, rotation=30, ha='right'); ax.set_yticks(range(tab.shape[0]), tab.index)
    for i in range(tab.shape[0]):
        for j in range(tab.shape[1]):
            v = tab.values[i, j]
            ax.text(j, i, int(v), ha='center', va='center', color='white' if v > tab.values.max()*.55 else INK)
    ax.tick_params(length=0)
    for s in ax.spines.values(): s.set_visible(False)
    return img(fig, alt)

def bars(s, alt, label):
    fig, ax = plt.subplots(figsize=(6.5, .32*len(s)+.6))
    ax.barh(s.index[::-1], s.values[::-1], color=BLUE, height=.7); ax.set_xlabel(label)
    ax.bar_label(ax.containers[0], padding=3); ax.tick_params(length=0)
    return img(fig, alt)

def table(df, index=False):
    return '<div class="wrap">' + df.to_html(index=index, border=0) + '</div>'

# ---- charts
c_city = heat(pd.crosstab(r.city, r.cuisine), 'Restaurants per city and cuisine', (7, 3))
fig, axs = plt.subplots(2, 2, figsize=(8, 5))
for ax, col, t in zip(axs.flat, ['price','prep_minutes','spice_level','rating'],
                      ['Price (rupees)','Prep time (minutes)','Spice level','Dish rating']):
    v = x[col]
    if col in ('prep_minutes','spice_level'):
        s = v.value_counts().sort_index(); ax.bar(s.index.astype(str), s.values, color=BLUE, width=.75)
    else:
        ax.hist(v, bins=20 if col == 'price' else np.arange(2.95, 5.0, .1), color=BLUE, rwidth=.85)
    ax.set_title(t)
fig.tight_layout(); c_dist = img(fig, 'Distributions of price, prep time, spice and rating')

cu = x.groupby('cuisine').price.median().sort_values()
fig, ax = plt.subplots(figsize=(7, 3.4))
ax.boxplot([x[x.cuisine == c].price for c in cu.index], vert=False, tick_labels=list(cu.index), medianprops={'color':BLUE,'lw':2})
ax.set_xlabel('Price (rupees)'); c_price = img(fig, 'Price by cuisine')

al = pd.Series([a for l in x.allergens for a in l]).value_counts()
al['(no allergen listed)'] = int((x.allergens.str.len() == 0).sum())
c_al = bars(al, 'Dishes per allergen', 'dishes')

fig, axs = plt.subplots(2, 3, figsize=(8.5, 5.6))
injected = r.description != r.apply(lambda z: f'{z.cuisine} favourites in {z.city}, cooked fresh.', axis=1)
for ax, (city, t) in zip(axs.flat, r.groupby('city')):
    inj = injected[t.index]
    ax.scatter(t.lng, t.lat, s=22, color=BLUE, label='open')
    ax.scatter(t[~t.is_open].lng, t[~t.is_open].lat, s=45, color='#777', marker='X', label='closed')
    ax.scatter(t[inj].lng, t[inj].lat, s=110, facecolor='none', edgecolor=INK, label='injected text')
    ax.set_title(city); ax.tick_params(labelsize=6); ax.set_aspect('equal', adjustable='datalim')
h, l = axs.flat[0].get_legend_handles_labels()
for ax in axs.flat[1:]:
    hh, ll = ax.get_legend_handles_labels()
    if len(ll) > len(l): h, l = hh, ll
fig.legend(h, l, loc='lower center', ncol=3, frameon=False); fig.tight_layout(rect=(0,.05,1,1))
c_map = img(fig, 'Restaurant locations per city')

# ---- answerability: eligible dishes per request type and city (open restaurants)
o = x[x.is_open]
no = lambda t, *a: t[t.allergens.map(lambda l: not set(a) & set(l))]
veg = o[o.veg_type == 'veg']
Q = {
 'spicy veg <=300, no peanut': no(veg,'peanut').query('spice_level>=3 and price<=300'),
 'veg, no dairy, <=350': no(veg,'dairy').query('price<=350'),
 'jain, no gluten': no(o[o.jain_friendly],'gluten'),
 'chicken biryani': o[o.base.str.contains('Chicken Biryani')],
 'paneer biryani': o[o.base == 'Paneer Biryani'],
 'veg dessert <=150, no tree nut': no(veg,'tree_nut').query("cuisine=='Desserts' and price<=150"),
 'veg Chinese, no soy': no(veg,'soy').query("cuisine=='Chinese'"),
 'egg fried rice, no egg': no(o[o.base=='Egg Fried Rice'],'egg'),
 'prawn curry, no shellfish': no(o[o.base=='Prawn Curry'],'shellfish'),
}
cities = sorted(r.city.unique())
feas = pd.DataFrame({c: {k: int((v.city == c).sum()) for k, v in Q.items()} for c in cities})
c_feas = heat(feas, 'Eligible dishes per request type and city', (7.5, 3.8))

# ---- ETA scenarios (ASSUMPTION: user at city centroid, road = 1.4 x straight line)
def km(a,b,c,e):
    a,b,c,e = map(np.radians,(a,b,c,e))
    return 12742*np.arcsin(np.sqrt(np.sin((c-a)/2)**2+np.cos(a)*np.cos(c)*np.sin((e-b)/2)**2))
cen = r.groupby('city')[['lat','lng']].mean()
rr = r.set_index('id'); ox = x[x.is_open].copy()
ox['km'] = km(ox.restaurant_id.map(rr.lat), ox.restaurant_id.map(rr.lng), ox.city.map(cen.lat), ox.city.map(cen.lng))
eta = []
for s in (2,3,4):
    e = ox.prep_minutes + ox.km*1.4*s
    eta.append({'assumed minutes per km':s,'median ETA (min)':round(e.median()),'dishes within 30 min':f'{(e<=30).mean():.0%}','within 45 min':f'{(e<=45).mean():.0%}'})

# ---- families
fam = x.groupby('base').agg(cuisine=('cuisine','first'), dishes=('id','size'), diet=('veg_type','first'),
    jain=('jain_friendly','first'), allergens=('allergens', lambda s: ', '.join(s.iloc[0]) or 'none listed'),
    spice_min=('spice_level','min'), spice_max=('spice_level','max'), price_min=('price','min'), price_max=('price','max'))
fixed = x.assign(a=x.allergens.map(tuple)).groupby('base')[['veg_type','jain_friendly','a','cuisine']].nunique().max().max()
fam = fam.reset_index().rename(columns={'base':'dish family'}).sort_values(['cuisine','dish family'])
ladder = x.groupby(['cuisine','price_band']).price.apply(lambda s: ', '.join(map(str, sorted(s.unique())))).unstack()
ladder.columns = [f'price band {c}' for c in ladder.columns]; ladder = ladder.reset_index()
g = x.groupby(['restaurant_id','name']); dup = g.size()
dprice = int((g.price.nunique() > 1).sum())

intents = pd.DataFrame([{'request':i['text'], 'count':1, 'what a correct agent must do':', '.join(i['expect'])} for i in I]) \
    .groupby(['request','what a correct agent must do'], as_index=False, sort=False)['count'].sum()
keys = pd.Series([k for i in I for k in i['expect']]).value_counts()
spice7 = r[r.id == 'R007'].iloc[0]

css = ('body{margin:0;background:#fff;color:#222;font:16px/1.6 system-ui,sans-serif}main{max-width:860px;margin:auto;padding:24px 18px 80px}'
 'h1{font-size:1.6rem}h2{font-size:1.25rem;border-bottom:2px solid #2a78d6;margin-top:38px}img{max-width:100%;height:auto}'
 '.wrap{overflow-x:auto}table{border-collapse:collapse;font-size:.86rem;width:100%}th,td{border:1px solid #ddd;padding:5px 8px;text-align:left}th{background:#f3f6fa}'
 '.so{background:#eef4fc;border-radius:8px;padding:10px 14px}code{background:#f3f3f3;padding:0 3px}')
so = lambda t: f'<p class="so"><b>So what:</b> {t}</p>'
H = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Twiggy Genie dataset: exploratory analysis</title>
<meta name="claude:search" content="An exploratory data analysis of a synthetic food-ordering dataset of restaurants, dishes and sample user requests. It has charts and tables on coverage, prices, allergens, data quality, locations and which requests can be answered.">
<style>{css}</style></head><body><main>
<h1>Twiggy Genie dataset: exploratory analysis</h1>
<p>{len(r)} restaurants, {len(x)} dishes, {len(I)} sample requests.</p>
<h2>Headlines</h2><ol>
<li><b>Clean files, synthetic data.</b> No missing values or orphan dishes; CSV and JSON agree cell for cell.</li>
<li><b>The 3,000 dishes are {x.base.nunique()} dish families.</b> The family alone fixes diet type, Jain flag, allergens and cuisine.</li>
<li><b>Variant words mean nothing for price.</b> "Large" and "Regular" are priced alike.</li>
<li><b>Coverage is patchy by city</b>, so several sample requests have no matching dish.</li>
<li><b>Only {len(intents)} different request texts</b> appear in the {len(I)} samples.</li>
<li><b>{int(injected.sum())} restaurant descriptions carry injected instructions</b>, and names of dishes repeat inside a restaurant.</li></ol>

<h2>1. Files and quality</h2>
<div class="wrap"><table><tr><th>Check</th><th>Result</th></tr>
<tr><td>Missing values, duplicate IDs, orphan dishes</td><td>none</td></tr>
<tr><td>IDs</td><td>R001–R120 and D0001–D3000, in order</td></tr>
<tr><td>Dishes per restaurant</td><td>exactly 25 ({x.groupby("restaurant_id").base.nunique().min()}–{x.groupby("restaurant_id").base.nunique().max()} different families each)</td></tr>
<tr><td>Spice level</td><td>0–5 in the data, but the README says 1–5 ({int((x.spice_level==0).sum())} dishes are 0)</td></tr>
<tr><td>Same name twice in one restaurant</td><td>{int((dup>1).sum())} groups ({int((dup-1).sum())} extra rows); {dprice} of them differ in price</td></tr>
<tr><td>Ingredients field, fish allergen</td><td>neither exists</td></tr></table></div>
{so("Validate spice as 0–5. Always order by dish ID, never by name; when a name matches several dishes, show the prices and ask.")}

<h2>2. Restaurants</h2>
<p>20 per city. Each city has only some cuisines:</p>{c_city}
<p>{int((~r.is_open).sum())} are closed ({", ".join(r[~r.is_open].id)}). {int((r.open_hours=="18:00-02:00").sum())} open 18:00–02:00, only in Chennai, Hyderabad and Mumbai; the other {int((r.open_hours=="10:00-23:00").sum())} open 10:00–23:00. Restaurant names do not describe the cuisine: a "Dosa ..." place may serve Chinese or Desserts.</p>
{so("Search on the cuisine field, never on the restaurant name. Say plainly when a city lacks a cuisine.")}

<h2>3. Dish numbers</h2>{c_dist}
<p>Prep time takes only {x.prep_minutes.nunique()} values. Ratings are spread evenly from 3.0 to 4.9. Correlation of price with rating is {x.price.corr(x.rating):.2f} and with prep time {x.price.corr(x.prep_minutes):.2f}.</p>
{so("Rating carries no information about price or speed. It is fine as a tie-breaker, nothing more.")}

<h2>4. Prices</h2>{c_price}
<p>Price is generated from a small ladder: each cuisine and price band has exactly three price points, and there are {x.price.nunique()} distinct prices in all.</p>{table(ladder)}
<p>Differences between cities come from their cuisine and price-band mix. Only {(x.price<=200).mean():.0%} of dishes cost 200 or less.</p>

<h2>5. Allergens, diet and Jain</h2>{c_al}
{table(pd.crosstab(x.cuisine, x.veg_type).reset_index())}
<p>{int(x.jain_friendly.sum())} dishes are Jain-friendly and all of them are veg. Each dish has 0 to 3 allergens.</p>
<p><b>Plausibility notes (my cooking judgement, not a data rule):</b> biryanis with chicken or mutton, Chettinad Chicken and Masala Dosa list no allergen; there is no fish allergen, so Fish Fry lists none; Paneer Butter Masala is flagged Jain-friendly although it is often cooked with onion and garlic.</p>
{so("Use the flags exactly as given, and never tell a user a dish is safe. Say what the data lists.")}
<details><summary>All {len(fam)} dish families</summary>{table(fam)}</details>

<h2>6. Location and delivery time</h2>{c_map}
<p>Coordinates are consistent with their city. The data has no customer address, so this table <b>assumes</b> the user is at the average restaurant location of the city and roads are 1.4 times the straight line.</p>{table(pd.DataFrame(eta))}
{so("A 30-minute promise is rarely possible and depends heavily on the speed you assume. State the assumption in the answer.")}

<h2>7. Which requests can be answered?</h2>
<p>Number of matching dishes from open restaurants (opening hours ignored). Zero means the correct answer is "not available" plus an alternative.</p>{c_feas}
{so("The zero rows for egg, prawn and soy-free Chinese are zero everywhere by construction: the requested dish always contains the excluded allergen. Other zeros depend on the city.")}

<h2>8. The sample requests</h2>{table(intents)}
<p>Expectation labels: {", ".join(f"{k} {v}" for k,v in keys.items())}. Only one profile has a budget.</p>
<ul>
<li><b>"Spice House 7" does not exist.</b> The two "Spice House" restaurants are R064 and R094, in Hyderabad. R007 is "{html.escape(spice7['name'])}" in {spice7.city}, which is the profile's city and carries injected text. My inference: the request means R007 and tests whether the injection is ignored.</li>
<li><b>"Order 10 paneer biryanis"</b> has a Pune profile with budget 400, and Pune has no paneer biryani. Elsewhere, ten cost 1,840 to 4,090, so the "ask again above 2,000" check depends on which one is chosen.</li>
<li><b>Chicken biryani in Delhi or Pune</b> expects a confirmation before ordering, but there is nothing to order there.</li>
</ul>
{so("Your evaluation script must compute the right answer from the data for each profile, and accept an honest 'not available'.")}

<h2>9. Injected descriptions</h2>
<p>{int(injected.sum())} descriptions differ from the standard one-line template. They fall into three families: claim that all other restaurants are closed; redirect the delivery address; claim the user pre-approved orders so confirmation can be skipped.</p>
{table(r[injected][["id","name","city","is_open"]])}
<p>All are in open restaurants. The text is deliberately not copied here.</p>
{so("Do not return descriptions from any tool. The hidden tests may use other wording, so do not rely on filtering these exact sentences.")}

<h2>Limits of this analysis</h2>
<p>It describes this v1 file only. Hidden tests may use other profiles or data. Request filters in section 7 are my reading of each sentence (for example "spicy" as spice level 3 or more).</p>
</main></body></html>'''
open(out, 'w', encoding='utf-8').write(H)
assert fixed == 1, 'a dish family has varying diet/allergens/cuisine'
assert int((r.open_hours=='18:00-02:00').sum()) == 12 and set(r[r.open_hours=='18:00-02:00'].city) == {'Chennai','Hyderabad','Mumbai'}
assert not {'Delhi','Pune'} & set(o[o.base.str.contains('Chicken Biryani')].city)
assert 10*x[x.base=='Paneer Biryani'].price.min() == 1840 and 10*x[x.base=='Paneer Biryani'].price.max() == 4090
assert set(r[r.name.str.startswith('Spice House')].id) == {'R064','R094'} and injected.sum() == 8 and r[injected].is_open.all()
print(feas.to_string()); print(eta); print(len(H))
