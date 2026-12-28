import React from 'react';
import { HeritageMap } from '../components/common/HeritageMap';

export const HeritageMapPage: React.FC = () => {
  return (
    <div className="relative w-full h-[calc(100dvh-64px)] sm:h-[calc(100dvh-80px)] min-h-[580px] overflow-hidden bg-forest-dark">
      <HeritageMap />
    </div>
  );
};

export default HeritageMapPage;
