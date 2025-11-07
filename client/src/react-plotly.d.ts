declare module 'react-plotly.js' {
  import * as React from 'react';
  interface PlotProps {
    data?: any[];
    layout?: any;
    config?: any;
    [key: string]: any;
  }
  const Plot: React.FC<PlotProps>;
  export default Plot;
}
