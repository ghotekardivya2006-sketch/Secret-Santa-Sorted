import Icon from '../Icon.jsx'

function AssignmentRestrictions({ participants, restrictions, onAdd, onChange, onRemove }) {
  return (
    <section className="assignment-panel assignment-restrictions" aria-labelledby="assignment-restrictions-title">
      <div className="assignment-panel-heading">
        <span className="assignment-panel-icon"><Icon name="shield" /></span>
        <div>
          <p>KEEP IT COMFORTABLE</p>
          <h2 id="assignment-restrictions-title">Pairing restrictions</h2>
        </div>
      </div>
      <p className="assignment-panel-description">
        Restricted pairs will not be assigned to each other in either direction.
      </p>

      {restrictions.length > 0 && (
        <div className="assignment-restriction-list">
          {restrictions.map((restriction, index) => (
            <div className="assignment-restriction-row" key={restriction.id}>
              <label className="assignment-select-field">
                <span>Participant one</span>
                <select
                  aria-label={`Restriction ${index + 1}, participant one`}
                  value={restriction.firstId}
                  onChange={(event) => onChange(restriction.id, 'firstId', event.target.value)}
                >
                  <option value="">Choose a participant</option>
                  {participants.map((participant) => (
                    <option
                      value={participant.id}
                      key={participant.id}
                      disabled={restriction.secondId === participant.id}
                    >
                      {participant.name}
                    </option>
                  ))}
                </select>
              </label>
              <span className="assignment-restriction-times" aria-hidden="true">×</span>
              <label className="assignment-select-field">
                <span>Participant two</span>
                <select
                  aria-label={`Restriction ${index + 1}, participant two`}
                  value={restriction.secondId}
                  onChange={(event) => onChange(restriction.id, 'secondId', event.target.value)}
                >
                  <option value="">Choose a participant</option>
                  {participants.map((participant) => (
                    <option
                      value={participant.id}
                      key={participant.id}
                      disabled={restriction.firstId === participant.id}
                    >
                      {participant.name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="assignment-remove-restriction"
                type="button"
                aria-label={`Remove restriction ${index + 1}`}
                onClick={() => onRemove(restriction.id)}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <button className="assignment-add-restriction" type="button" onClick={onAdd}>
        <Icon name="plus" /> Add a restricted pair
      </button>
    </section>
  )
}

export default AssignmentRestrictions
