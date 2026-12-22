// Everything a client changes lives here. Colors are in style.css, on the :root line.
// Surface: id:[name, square feet, dollars per square foot, clean at the start?]
const SURF={drive:['Driveway',480,.30,1],walk:['Front walk',90,.30,0],side:['Sidewalk',200,.30,0],patio:['Patio',300,.30,0],deck:['Deck',220,.45,0]};
const CARS={1:250,2:480,3:720};             // driveway square feet, by how many cars fit side by side
const ROUND=5;                              // prices round to the nearest 5 dollars
const MINIMUM=125;                          // smallest visit
const FROM=false;                           // true writes "from $145"
const CLOSED=[0];                           // days off: 0 Sunday to 6 Saturday
const HOLIDAYS=['12-25','1-1'];             // month-day
const EMAIL='';                             // requests go here by email. Leave both empty for the sample message
const PHONE='';                             // or by text, like '+15555550100'. Works with or without EMAIL
