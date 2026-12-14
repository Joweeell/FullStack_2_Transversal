import regions from '../data/chile-regions.json'

export default function LocationFields({ region, comuna, onChange }) {
  const communes = regions[region] || []

  return (
    <>
      <label>
        Region
        <select
          name="region"
          required
          value={region}
          onChange={e => onChange(e.target.value, '')}
        >
          <option value="">Selecciona una region</option>
          {Object.keys(regions).map(value => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
      </label>

      <label>
        Comuna
        <select
          name="comuna"
          required
          disabled={!region}
          value={comuna}
          onChange={e => onChange(region, e.target.value)}
        >
          <option value="">Selecciona una comuna</option>
          {communes.map(value => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
      </label>
    </>
  )
}