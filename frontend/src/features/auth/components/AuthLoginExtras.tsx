'use client';

import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface AuthLoginExtrasProps {
  keepMe: boolean;
  onKeepMeChange: (checked: boolean) => void;
}

export function AuthLoginExtras({
  keepMe,
  onKeepMeChange,
}: AuthLoginExtrasProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between pt-1">
      <div className="flex items-center space-x-2">
        <Checkbox
          checked={keepMe}
          onCheckedChange={(value) => onKeepMeChange(value === true)}
        />
        <Label className="text-xs">Keep me signed in</Label>
      </div>
      <a href="#" className="text-xs underline">
        Forgot?
      </a>
    </div>
  );
}
