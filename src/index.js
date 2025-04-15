import React from 'react';
import ReactDOM from 'react-dom';
import './index.scss';
import App from './App';
import InvoiageApp from "./InvoiageApp"
import reportWebVitals from './reportWebVitals';

const Component = process.env.REACT_APP_MODE === 'invoiage' ? InvoiageApp : App;

ReactDOM.render(
  <React.StrictMode>
    <Component />
  </React.StrictMode>,
  document.getElementById('root')
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
