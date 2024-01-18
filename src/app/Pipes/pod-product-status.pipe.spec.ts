import { PodProductStatusPipe } from './pod-product-status.pipe';

describe('PodProductStatusPipe', () => {
  it('create an instance', () => {
    const pipe = new PodProductStatusPipe();
    expect(pipe).toBeTruthy();
  });
});
