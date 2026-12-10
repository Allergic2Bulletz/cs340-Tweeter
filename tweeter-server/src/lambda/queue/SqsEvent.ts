// AI-assisted: see AI-ATTRIBUTION.md

// The part of an SQS-triggered Lambda event the queue handlers use. An event
// holds up to the trigger's BatchSize records.
export interface SqsEvent {
  Records: { messageId: string; body: string }[];
}

// Runs handleBody on each record in order. If one throws, the Lambda fails and
// SQS makes the whole batch visible again for a retry (after 5 failed
// receives a message moves to the dead-letter queue).
export async function forEachRecord<T>(
  event: SqsEvent,
  handleBody: (body: T) => Promise<void>,
): Promise<void> {
  for (const record of event.Records) {
    try {
      await handleBody(JSON.parse(record.body) as T);
    } catch (error) {
      console.error(`Failed on SQS message ${record.messageId}`, error);
      throw error;
    }
  }
}
