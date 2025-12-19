
// Assignment3
// Bonus (2 Grades)
// How to deliver the bonus?
// 1- Solve the problem Majority Element on LeetCode
// 2- Inside your assignment folder, create a SEPARATE FILE and name it “bonus.js”
// 3- Copy the code that you have submitted on the website inside ”bonus.js” file


var majorityElement = function(nums) {
  const limit = nums.length / 2;
  const counts = nums.reduce((acc, num) => {
    acc[num] = (acc[num] || 0) + 1;
    return acc;
  }, {});

  for (let key in counts) {
    if (counts[key] > limit) {
      return Number(key);
    }
  }
};



//---------------------------------End-------------------------------------------//