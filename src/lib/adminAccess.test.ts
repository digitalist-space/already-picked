import test from "node:test";import assert from "node:assert/strict";import {authorizedAdmin} from "./adminAccess.ts";
test("admin authentication fails closed",()=>{assert.equal(authorizedAdmin("key","key"),true);assert.equal(authorizedAdmin("wrong","key"),false);assert.equal(authorizedAdmin("key",""),false);assert.equal(authorizedAdmin(null,"key"),false);});
