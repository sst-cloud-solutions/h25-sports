import React from 'react';
import Badge from '../common/Badge';

const EventItem = ({ event }) => {
  const getEventIcon = (type) => {
    switch (type) {
      case 'goal':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
        );
      case 'yellow_card':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <rect x="6" y="4" width="12" height="16" rx="1" />
          </svg>
        );
      case 'red_card':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <rect x="6" y="4" width="12" height="16" rx="1" />
          </svg>
        );
      case 'substitution':
        return (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getEventBadgeVariant = (type) => {
    switch (type) {
      case 'goal':
        return 'success';
      case 'yellow_card':
        return 'warning';
      case 'red_card':
        return 'danger';
      case 'substitution':
        return 'info';
      default:
        return 'pill';
    }
  };

  const getEventColor = (type) => {
    switch (type) {
      case 'goal':
        return 'text-[var(--color-status-success)]';
      case 'yellow_card':
        return 'text-[var(--color-status-warning)]';
      case 'red_card':
        return 'text-[var(--color-status-danger)]';
      case 'substitution':
        return 'text-[var(--color-status-info)]';
      default:
        return 'text-[var(--color-text-muted)]';
    }
  };

  const teamBadgeVariant = event.team === 'MUN' ? 'danger' : 'info';

  return (
    <div className="flex items-start gap-4 p-4 rounded-lg hover:bg-[var(--color-bg-surface-alt)] transition-colors">
      {/* Time Badge */}
      <div className="flex-shrink-0">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[var(--color-bg-surface-alt)] text-[var(--color-text-primary)] font-bold">
          {event.minute}'
        </div>
      </div>

      {/* Event Icon */}
      <div className={`flex-shrink-0 ${getEventColor(event.type)}`}>
        {getEventIcon(event.type)}
      </div>

      {/* Event Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <Badge variant={getEventBadgeVariant(event.type)} className="text-xs">
            {event.type.replace('_', ' ')}
          </Badge>
          <Badge variant={teamBadgeVariant} className="text-xs">
            {event.team}
          </Badge>
        </div>

        {event.type === 'goal' && (
          <div>
            <p className="text-[var(--color-text-primary)] font-semibold">
              Goal by {event.player}
            </p>
            {event.assist && (
              <p className="text-sm text-[var(--color-text-muted)]">
                Assisted by {event.assist}
              </p>
            )}
          </div>
        )}

        {(event.type === 'yellow_card' || event.type === 'red_card') && (
          <div>
            <p className="text-[var(--color-text-primary)] font-semibold">
              {event.player}
            </p>
            <p className="text-sm text-[var(--color-text-muted)]">
              {event.description}
            </p>
          </div>
        )}

        {event.type === 'substitution' && (
          <div>
            <p className="text-[var(--color-text-primary)]">
              <span className="text-[var(--color-status-danger)]">{event.playerOut}</span>
              {' '}
              <svg className="inline w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
              {' '}
              <span className="text-[var(--color-status-success)]">{event.playerIn}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventItem;
