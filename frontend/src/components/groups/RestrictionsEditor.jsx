import Icon from '../Icon.jsx'

function RestrictionsEditor({
  participants,
  restrictions,
  errors,
  onAdd,
  onChange,
  onRemove,
}) {
  return (
    <section className="group-form-section restriction-section" aria-labelledby="restrictions-heading">
      <div className="group-section-heading">
        <div>
          <p className="group-section-kicker">OPTIONAL DETAILS</p>
          <h3 id="restrictions-heading">Pairing restrictions</h3>
          <p>Choose pairs who should not be matched together. No assignments are generated here.</p>
        </div>
        <span className="section-step-number">05</span>
      </div>

      {restrictions.length > 0 && (
        <div className="restriction-list">
          {restrictions.map((restriction, index) => (
            <div className="restriction-row" key={restriction.id}>
              <div className="restriction-select-field">
                <label htmlFor={`restriction-${restriction.id}-first`}>Participant one</label>
                <select
                  id={`restriction-${restriction.id}-first`}
                  value={restriction.first}
                  aria-invalid={Boolean(errors[restriction.id])}
                  onChange={(event) => onChange(restriction.id, 'first', event.target.value)}
                >
                  <option value="">Choose a guest</option>
                  {participants.map((participant) => (
                    <option
                      value={participant.id}
                      key={participant.id}
                      disabled={restriction.second === String(participant.id)}
                    >
                      {participant.name} ({participant.email})
                    </option>
                  ))}
                </select>
              </div>
              <span className="restriction-divider" aria-hidden="true">×</span>
              <div className="restriction-select-field">
                <label htmlFor={`restriction-${restriction.id}-second`}>Participant two</label>
                <select
                  id={`restriction-${restriction.id}-second`}
                  value={restriction.second}
                  aria-invalid={Boolean(errors[restriction.id])}
                  onChange={(event) => onChange(restriction.id, 'second', event.target.value)}
                >
                  <option value="">Choose a guest</option>
                  {participants.map((participant) => (
                    <option
                      value={participant.id}
                      key={participant.id}
                      disabled={restriction.first === String(participant.id)}
                    >
                      {participant.name} ({participant.email})
                    </option>
                  ))}
                </select>
              </div>
              <button
                className="remove-restriction"
                type="button"
                aria-label={`Remove restriction ${index + 1}`}
                onClick={() => onRemove(restriction.id)}
              >
                <span aria-hidden="true">×</span>
              </button>
              {errors[restriction.id] && (
                <p className="group-field-error restriction-error" role="alert">
                  {errors[restriction.id]}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <button className="add-participant-button" type="button" onClick={onAdd}>
        <span><Icon name="plus" /></span> Add a pairing restriction
      </button>
    </section>
  )
}

export default RestrictionsEditor
