const amount = 1000;

console.log(amount);


const price = 2500;
const quantity = 3;

console.log(price * quantity)


const income = 200000;
const expense = 200000;

if(income > expense){
    console.log("黒字です");
}
else if(income < expense){
    console.log("赤字です");
}
else{
    console.log("収支ゼロです");
}

function calculateBalance(income,expense){
    return(income - expense);
}

const balance = calculateBalance(300000,220000);

console.log(balance);

const expenses = [1200,800,3000,500];
let total = 0;
for (let i = 0; i < expenses.length; i++) {
    total += expenses[i];  
}

console.log(total)

const expense = {
    amount:3500,
    date:"2026-11-18",
    memo:"スーパー"
};

console.log(expense.amount);

const expenses = [
{
    amount: 1000,
    memo: "朝ごはん"
},
{
    amount: 2000,
    memo: "昼ごはん"
},
{
    amount: 3000,
    memo: "夕ごはん"
}
];

console.log(expenses[1].amount)

const expenses = [
    { amount: 1000, memo: "朝ごはん" },
    { amount: 2000, memo: "昼ごはん" },
    { amount: 3000, memo: "夕ごはん" }
];
console.log(expenses[2].memo)

const expenses = [
    { amount: 1000, memo: "朝ごはん" },
    { amount: 2000, memo: "昼ごはん" },
    { amount: 3000, memo: "夕ごはん" }
];

let total = 0;
for(let i = 0; i <expenses.length; i++){
    total += expenses[i].amount;
}


console.log(total)