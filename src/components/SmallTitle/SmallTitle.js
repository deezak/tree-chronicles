import React, { useState } from 'react';
import './SmallTitle.css';
import AsciiArt from '../ui/AsciiArt';

const SmallTitle = () => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="small-tree-title"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="small-title-wordmark">
        <div className="small-tree-chronicles" aria-hidden="true">The Tree Chronicles</div>
        <div className="small-tree-title-pixel-art">
          <AsciiArt
            text="The Tree Chronicles"
            mode="pixel"
            animation={isHovered ? 'scramble' : 'none'}
            columns={200}
            fontSize={27}
            ariaLabel="The Tree Chronicles"
          />
        </div>
      </div>
    </div>
  );
}

export default SmallTitle;