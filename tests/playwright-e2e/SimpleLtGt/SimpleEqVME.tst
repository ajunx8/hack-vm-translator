load SimpleEq.vm,
compare-to SimpleEq.cmp,

set RAM[0] 256,  // initializes the stack pointer

repeat 9 {       // SimpleAdd.vm has 3 VM commands
  vmstep;
}

// Outputs the stack pointer and the value at the stack's base
output-list RAM[0]%D2.6.2 RAM[256]%D2.6.2 RAM[257]%D2.6.2 RAM[258]%D2.6.2;
output;