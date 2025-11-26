import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrivacyPolicyFull } from './privacy-policy-full';

describe('PrivacyPolicyFull', () => {
  let component: PrivacyPolicyFull;
  let fixture: ComponentFixture<PrivacyPolicyFull>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrivacyPolicyFull]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PrivacyPolicyFull);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
