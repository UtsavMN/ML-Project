fetch("http://localhost:3000/api/mandi-records")
  .then(r => r.json())
  .then(d => console.log(d.records[0]))
  .catch(console.error);
