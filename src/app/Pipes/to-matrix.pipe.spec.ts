import { ToMatrixPipe } from './to-matrix.pipe';

describe('ToMatrixPipe - transform an array into an array of arrays', () => {
  // this pipe was created to be used in the product list component
  // it takes an array of products and returns an array of arrays of products
  // the inner arrays are the rows of the product list
  // the number of products in each row is determined by the number of columns
  // the number of columns is determined by the width of the screen, as the viewtype is inittially
  // the number of columns is calculated in the product list component, per viewtype selected
  // the number of columns is passed to the pipe as a parameter

  // the purpose of the pipe is to fix a problem with the cdk virtual scroll
  // the cdk virtual scroll jitters when the number of items per row is more than 1
  // the pipe is used to create a single row of products for the cdk virtual scroll, to solve the jittering problem

  const pipe = new ToMatrixPipe();

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return an empty array if an empty array is passed', () => {
    expect(pipe.transform([], 0)).toEqual([]);
    expect(pipe.transform([], 2, 900)).toEqual([]);
  });

  it('should return an empty array if the window width is not a number and is truthy, otherwise return a matrix', () => {
    expect(pipe.transform([1, 2, 3], 2, 'not a number')).toEqual([]);
    expect(pipe.transform([1, 2, 3], 2, '')).toEqual([[1, 2], [3]]);
    // lol at copilot taking prompts too literally
  });

  it('should return the right number of rows', () => {
    expect(pipe.transform([1, 2, 3], 1)).toEqual([[1], [2], [3]]);
    expect(pipe.transform([1, 2, 3, 4, 5, 6], 2)).toEqual([
      [1, 2],
      [3, 4],
      [5, 6],
    ]);
    expect(pipe.transform([1, 2, 3, 4, 5, 6], 3)).toEqual([
      [1, 2, 3],
      [4, 5, 6],
    ]);
    expect(pipe.transform([1, 2, 3, 4, 5, 6], 4)).toEqual([
      [1, 2, 3, 4],
      [5, 6],
    ]);
  });
});
