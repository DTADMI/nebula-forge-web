"use client";
import React from "react";
import { IurPanelRender } from "@/lib/simulator/iur-panel-render";
import type { IurParams } from "@/lib/simulator/iur";
export function IurPanel({ params, onChange }: { params: IurParams; onChange: (p: IurParams) => void }) { return React.createElement(IurPanelRender, { params, onChange }); }