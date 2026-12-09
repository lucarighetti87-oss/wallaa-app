import test from 'node:test';
import assert from 'node:assert/strict';
import {registrationProfileComplete} from '../src/services/registrationProfile.mjs';
const adult={firstName:'Review',lastName:'Test',email:'review@example.invalid',phone:'3331234567',adultConfirmed:true};
test('account registration needs no exact birth information',()=>{
 assert.equal(registrationProfileComplete(adult),true);
 for(const field of ['firstName','lastName','email','phone'])assert.equal(registrationProfileComplete({...adult,[field]:' '}),false);
 for(const value of [false,undefined,'true',1])assert.equal(registrationProfileComplete({...adult,adultConfirmed:value}),false);
});
