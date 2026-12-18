import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { fields } from '../../interfaces/interfaces';
@Component({
  selector: 'nutrient-inputs',
  imports: [ReactiveFormsModule],
  templateUrl: './nutrient-inputs.html',
})
export class NutrientInputs {
  @Input({ required: true }) form!: FormGroup;
  @Input() goals = false;
  fields = fields;
}
