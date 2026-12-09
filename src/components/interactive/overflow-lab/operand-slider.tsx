import type { Component } from "solid-js";
import {
  Slider,
  SliderLabel,
  SliderThumb,
  SliderTrack,
  SliderValueLabel,
} from "@/components/ui/slider";

export interface OperandSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

export const OperandSlider: Component<OperandSliderProps> = (props) => (
  <Slider
    value={[props.value]}
    minValue={props.min}
    maxValue={props.max}
    step={1}
    onChange={(values: number[]) => {
      if (typeof values[0] === "number") props.onChange(values[0]);
    }}
  >
    <div class="flex items-center justify-between">
      <SliderLabel class="font-mono text-xs text-muted-foreground">
        {props.label}
      </SliderLabel>
      <SliderValueLabel class="font-mono text-xs font-semibold text-foreground" />
    </div>
    <SliderTrack class="il-slider-track">
      <SliderThumb class="il-slider-thumb" />
    </SliderTrack>
  </Slider>
);
