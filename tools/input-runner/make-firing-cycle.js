const fs = require('fs');
const steps = [{atMs:0, action:'buttonDown', key:'right'}];
for (let i = 0; i < 20; i++) {
  steps.push({atMs:250 + i*300, action:'buttonDown', key:'left'});
  steps.push({atMs:350 + i*300, action:'buttonUp', key:'left'});
}
steps.push({atMs:6400, action:'buttonUp', key:'right'});
fs.writeFileSync(require('path').join(__dirname,'firing-cycle.json'), JSON.stringify(steps, null, 2));
