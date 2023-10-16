import { TaskSendingStatusPipe } from './task-sending-status.pipe';

describe('TaskSendingStatusPipe', () => {
  it('create an instance', () => {
    const pipe = new TaskSendingStatusPipe();
    expect(pipe).toBeTruthy();
  });
});
