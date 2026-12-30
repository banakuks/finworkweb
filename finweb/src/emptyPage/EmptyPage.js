import React from 'react';
import { FaBoxOpen } from 'react-icons/fa';
import logo from './assets/searching_18805373.png';
import { FormattedMessage } from 'react-intl';

const EmptyPage = ({
  message = <FormattedMessage id="Nuk ka asnjë të dhënë të regjistruar" />,
}) => {
  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* <div className="loader mt-44">
        <div className="loaderMiniContainer">
          <div className="barContainer">
            <span className="bar"></span>
            <span className="bar bar2"></span>
          </div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 101 114"
            className="svgIcon"
          >
            <circle
              strokeWidth="7"
              stroke="currentColor"
              transform="rotate(36.0692 46.1726 46.1727)"
              r="29.5497"
              cy="46.1727"
              cx="46.1726"
            ></circle>
            <line
              strokeWidth="7"
              stroke="currentColor"
              y2="111.784"
              x2="97.7088"
              y1="67.7837"
              x1="61.7089"
            ></line>
          </svg>
        </div>
      </div> */}
      <div className="flex-1 flex justify-center my-auto">
        {/* <img
          src={require('../../assets/icons/data1.jpg')}
          alt="Invoicing process illustration"
          className="w-80 h-80"
        /> */}
        {/* <FaBoxOpen className="w-40 h-40 mb-4 text-gray-400 mt-44" /> */}
        {/* {logo} */}{' '}
        <img className="w-60 h-60 mb-4 text-gray-400 mt-40" src={logo}></img>
      </div>
      <p className="text-gray-600 mt-3 text-sm">{message}</p>

      {/* <style>
        {`
                .loader {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .loaderMiniContainer {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                    width: 140px;
                    height: fit-content;
                }
                .barContainer {
                    width: 100%;
                    height: fit-content;
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                    justify-content: center;
                    gap: 10px;
                    background-position: left;
                }
                .bar {
                    width: 100%;
                    height: 8px;
                    background: linear-gradient(
                        to right,
                        rgb(156, 163, 175),
                        rgb(209, 213, 219),
                        rgb(156, 163, 175)
                    );
                    background-size: 200% 100%;
                    border-radius: 10px;
                    animation: bar ease-in-out 3s infinite alternate-reverse;
                }
                @keyframes bar {
                    0% {
                        background-position: left;
                    }
                    100% {
                        background-position: right;
                    }
                }
                .bar2 {
                    width: 50%;
                }
                .svgIcon {
                    position: absolute;
                    left: -25px;
                    margin-top: 18px;
                    z-index: 2;
                    width: 90%;
                    animation: search ease-in-out 3s infinite alternate-reverse;
                    color: rgb(75, 85, 99, 0.8);
                }
                @keyframes search {
                    0% {
                        transform: translateX(0%) rotate(70deg);
                    }
                    100% {
                        transform: translateX(100px) rotate(10deg);
                    }
                }
                .svgIcon circle,
                .svgIcon line {
                    stroke: currentColor;
                }
                .svgIcon circle {
                    fill: rgba(156, 163, 175, 0.2);
                }
                `}
      </style> */}
    </div>
  );
};

export default EmptyPage;
