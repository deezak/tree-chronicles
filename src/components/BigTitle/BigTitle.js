import React, { useState } from 'react';
import './BigTitle.css';
import AsciiArt from '../ui/AsciiArt';

const BigTitle = () => {
  const [replayKey, setReplayKey] = useState(0);
  const replayAnimation = () => setReplayKey((key) => key + 1);

  const renderPixelTitle = (text) => (
    <div className="big-title-pixel-art" onMouseEnter={replayAnimation}>
      <AsciiArt
        key={`main-${replayKey}`}
        text={text}
        mode="pixel"
        animation="scramble"
        columns={180}
        fontSize={30}
        loop={false}
        textAlign="left"
        ariaLabel={`The ${text.replace(/\s+/g, ' ')}`}
      />
    </div>
  );

  return (
    <div className="big-title">
      <div className="tree-chronicles">
        {renderPixelTitle('The Tree Chronicles')}
      </div>
    </div>
  );
}

export default BigTitle