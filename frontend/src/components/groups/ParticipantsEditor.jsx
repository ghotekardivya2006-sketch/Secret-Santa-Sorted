import GroupField from './GroupField.jsx'
import Icon from '../Icon.jsx'

function ParticipantsEditor({ participants, errors, countError, onAdd, onChange, onRemove }) {
  return (
    <section className="group-form-section participant-section" aria-labelledby="participants-heading">
      <div className="group-section-heading">
        <div>
          <p className="group-section-kicker">BRING YOUR PEOPLE</p>
          <h3 id="participants-heading">Participants</h3>
          <p>Add at least three people with a unique email address for each guest.</p>
        </div>
        <span className="section-step-number">04</span>
      </div>

      <div className="participant-list">
        {participants.map((participant, index) => (
          <article className="participant-row" key={participant.id}>
            <div className="participant-row-heading">
              <span className="participant-number">Guest {String(index + 1).padStart(2, '0')}</span>
              <button
                className="remove-participant"
                type="button"
                aria-label={`Remove guest ${index + 1}`}
                onClick={() => onRemove(participant.id)}
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
            <div className="participant-fields">
              <GroupField
                id={`participant-${participant.id}-name`}
                label="Full name"
                value={participant.name}
                onChange={(event) => onChange(participant.id, 'name', event.target.value)}
                error={errors[participant.id]?.name}
                placeholder="e.g. Taylor Green"
              />
              <GroupField
                id={`participant-${participant.id}-email`}
                label="Email address"
                type="email"
                value={participant.email}
                onChange={(event) => onChange(participant.id, 'email', event.target.value)}
                error={errors[participant.id]?.email}
                placeholder="taylor@example.com"
              />
            </div>
          </article>
        ))}
      </div>

      {countError && (
        <p className="group-field-error participant-count-error" role="alert">
          {countError}
        </p>
      )}

      <button className="add-participant-button" type="button" onClick={onAdd}>
        <span><Icon name="plus" /></span> Add another participant
      </button>
    </section>
  )
}

export default ParticipantsEditor
