export interface KafkaPublisher {
  /**
   * Publish a message to Kafka.
   *
   * Note: topic is passed explicitly to keep it generic/reusable.
   */
  publish(topic: string, message: unknown): Promise<void>;
}


