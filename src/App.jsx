import {useState} from 'react';

function App(){
  const [days, setDays] = useState(1);

  return (
    <div>
      <h1>SplitEasy: Goa Trip</h1>
      <p>Number of days: {days}</p>
      <button onClick={() => setDays(days + 1)}>Add a Day</button>
      <button onClick={() => setDays(days - 1)}>Remove a Day from the Trip</button>
    </div>
  );
}

export default App;