import React from "react";
import "./Quote.css";

const Quote = () => {
  return (
    <section className="quote-section" id="quote" data-particle-scene="flow">
      {/* soft dot grid behind the quote */}
      <div className="quote-grid-bg" />

      <figure className="quote-container">
        <span className="quote-mark quote-mark--open" aria-hidden="true">&ldquo;</span>

        <blockquote className="quote-text">
          <span className="quote-line quote-lead">Development: Turning</span>

          <span className="quote-line quote-main">
            <span className="line-divider" aria-hidden="true" />
            <span className="word-coffee">Coffee</span>
            <span className="word-into">into</span>
            <span className="word-code">Code</span>
            <span className="line-divider" aria-hidden="true" />
          </span>

          <span className="quote-line quote-end">
            <span className="word-then">then</span>
            <span className="magic-pill">Magic</span>
            <span className="period">.</span>
          </span>
        </blockquote>

        <span className="quote-mark quote-mark--close" aria-hidden="true">&rdquo;</span>
      </figure>
    </section>
  );
};

export default Quote;
