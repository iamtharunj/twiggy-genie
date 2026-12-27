import { ALLERGENS, CITIES, DIETS } from './api';

/** Grey shapes where content is about to appear. The words beside it speak for screen readers. */
export const Skeleton = ({ kind, count = 3 }: { kind: 'talk' | 'lines' | 'cards'; count?: number }) => <div className={`skeleton ${kind}`} aria-hidden="true">{Array.from({ length: count }, (_, i) => <span key={i} />)}</div>;

/** The square veg / non-veg mark used on Indian food labels. */
export function Mark({ type }: { type: string }) {
  const veg = type === 'veg';
  const label = veg ? 'Vegetarian' : type === 'egg' ? 'Contains egg' : 'Non-vegetarian';
  return <span className={`mark ${veg ? 'veg' : 'nonveg'}`} role="img" aria-label={label} title={label} />;
}

export const DietMark = ({ diet }: { diet: string }) => <><Mark type={diet === 'nonveg' ? 'nonveg' : diet === 'eggetarian' ? 'egg' : 'veg'} />{DIETS.find(([id]) => id === diet)?.[1]}</>;

export type ProfileValues = { diet: string; city: string; budget: string; allergens: string[] };

export function DietFields({ value }: { value: Pick<ProfileValues, 'diet' | 'allergens'> }) {
  return (
    <>
      <fieldset>
        <legend>Diet</legend>
        <div className="choices">
          {DIETS.map(([id]) => (
            <label key={id} className="choice">
              <input type="radio" name="diet" value={id} defaultChecked={value.diet === id} />
              <DietMark diet={id} />
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Allergies <span className="hint">tap all that apply</span></legend>
        <div className="choices">
          {ALLERGENS.map(([id, label]) => (
            <label key={id} className="choice">
              <input type="checkbox" name="allergens" value={id} defaultChecked={value.allergens.includes(id)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}

/** Diet, city, budget and allergens. Uncontrolled: read with readProfile on submit. */
export function ProfileFields({ value }: { value: ProfileValues }) {
  return (
    <>
      <DietFields value={value} />
      <div className="row">
        <label className="field">City
          <select name="city" defaultValue={value.city}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="field">Budget per order (₹)
          <input name="budget" type="number" inputMode="numeric" min={1} max={100000} required defaultValue={value.budget} />
        </label>
      </div>
    </>
  );
}

export const readProfile = (f: FormData) => ({
  diet: String(f.get('diet')), city: String(f.get('city')), budget: Number(f.get('budget')),
  allergens: f.getAll('allergens').map(String),
});
