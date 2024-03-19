/* global fn */
AJS.layer = fn().mockImplementation((el) => {
  return {
    changeSize: fn().mockImplementation((width, height) => {
      $(el).width(width);
      $(el).height(height);
    }),
  };
});
