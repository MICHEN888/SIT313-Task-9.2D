import './App.css';
import Header from './components/head';
import Foot from './components/foot';
import Home from './view/home';

function App() {
  return (
    <div className="App">
      <div style={{ background: "#ff6b9d" }}>
        <div className="main" style={{ padding: "1em", boxSizing: "border-box" }}>
          <Header />
        </div>
      </div>

      <div className='main'>
        <Home />
      </div>

      <div style={{ background: "#ff6b9d" }}>
        <div className="main" style={{ padding: "1em", boxSizing: "border-box" }}>
          <Foot />
        </div>
      </div>
    </div>
  );
}

export default App;