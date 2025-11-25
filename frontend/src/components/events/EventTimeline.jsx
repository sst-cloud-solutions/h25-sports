import React from 'react';
import Card from '../common/Card';
import EventItem from './EventItem';

const EventTimeline = ({ events }) => {
  // Sort events by minute in descending order (most recent first)
  const sortedEvents = [...events].sort((a, b) => b.minute - a.minute);

  return (
    <Card>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">
          Match Events
        </h2>
        <div className="text-sm text-[var(--color-text-muted)]">
          {events.length} events
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
        {sortedEvents.map(event => (
          <EventItem key={event.id} event={event} />
        ))}
      </div>

      {/* Empty State */}
      {events.length === 0 && (
        <div className="text-center py-12">
          <p className="text-[var(--color-text-muted)]">No events recorded yet</p>
        </div>
      )}
    </Card>
  );
};

export default EventTimeline;
