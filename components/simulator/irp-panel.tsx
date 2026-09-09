"use client";
import React from "react";
import { IrpPanelRender } from "@/lib/simulator/irp-panel-render";
import type { IrpParams } from "@/lib/simulator/irp";
export function IrpPanel({ params, onChange }: { params: IrpParams; onChange: (p: IrpParams) => void }) { return React.createElement(IrpPanelRender, { params, onChange }); }