import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecordFormComponent } from './record-form.component';
import { OpsRecord } from '../../../../core/models/record.model';

describe('RecordFormComponent', () => {
  let fixture: ComponentFixture<RecordFormComponent>;
  let component: RecordFormComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecordFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RecordFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function setInput<T>(name: string, value: T): void {
    fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  }

  it('debe marcar inválido el formulario cuando los campos requeridos están vacíos', () => {
    setInput('open', true);

    component.form.controls.name.setValue('');
    component.form.controls.owner.setValue('');
    component.form.controls.category.setValue('');
    component.form.controls.amount.setValue(-1);

    expect(component.form.invalid).toBe(true);
    expect(component.form.controls.name.hasError('required')).toBe(true);
    expect(component.form.controls.owner.hasError('required')).toBe(true);
    expect(component.form.controls.category.hasError('required')).toBe(true);
    expect(component.form.controls.amount.hasError('min')).toBe(true);
  });

  it('debe emitir el payload al guardar cuando el formulario es válido', () => {
    setInput('open', true);
    const savedSpy = vi.fn();
    component.saved.subscribe(savedSpy);

    component.form.setValue({
      name: 'Servidor QA',
      owner: 'Ana García',
      status: 'active',
      priority: 'high',
      category: 'Infraestructura',
      amount: 1500,
    });

    component.onSubmit();

    expect(savedSpy).toHaveBeenCalledOnce();
    expect(savedSpy).toHaveBeenCalledWith({
      name: 'Servidor QA',
      owner: 'Ana García',
      status: 'active',
      priority: 'high',
      category: 'Infraestructura',
      amount: 1500,
    });
  });

  it('debe precargar los datos cuando se edita un registro existente', () => {
    const record: OpsRecord = {
      id: 7,
      name: 'Firewall perimetral',
      owner: 'Luis Pérez',
      status: 'pending',
      priority: 'high',
      category: 'Seguridad',
      amount: 2300,
      updatedAt: '2026-05-13T11:10:00.000Z',
    };

    setInput('record', record);
    setInput('open', true);

    expect(component.form.controls.name.value).toBe('Firewall perimetral');
    expect(component.form.controls.owner.value).toBe('Luis Pérez');
    expect(component.form.controls.status.value).toBe('pending');
    expect(component.form.controls.priority.value).toBe('high');
    expect(component.form.controls.category.value).toBe('Seguridad');
    expect(component.form.controls.amount.value).toBe(2300);
  });
});
