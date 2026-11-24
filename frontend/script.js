const expenseForm = document.getElementById("expenseForm");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const memoInput = document.getElementById("memo");
const typeInput = document.getElementById("type");
const expenseList = document.getElementById("expenseList");
const incomeList =document.getElementById("incomeList");
const totalExpenseDisplay =document.getElementById("totalExpense");
const totalIncomeDisplay = document.getElementById("totalIncome");
const balanceDisplay = document.getElementById("balance");
//データ読み込みの関数
function loadData(key){
    const savedData = localStorage.getItem(key);
    return savedData ? JSON.parse(savedData) : [];
}
let totalExpense = 0;
const expenses = loadData("expenses");
let totalIncome = 0;
const incomes = loadData("incomes");
//差額の合計する関数
function updateBalance() {
    const balance = totalIncome - totalExpense;
    balanceDisplay.textContent = balance + "円";
}
//ストレージ保存用関数
function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
} 
//リストの作成
function displayData(data,type){
    const listItem = document.createElement("li");
    listItem.textContent = `${data.date}:${data.memo}${data.amount}円`;
//削除処理
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "削除";
    listItem.appendChild(deleteButton);
        deleteButton.addEventListener("click",function(){
            listItem.remove();
            if(type === "expense"){
                const index = expenses.indexOf(data);
                if(index !== -1){
                expenses.splice(index,1);
                saveData("expenses",expenses);
                totalExpense -= data.amount;
                totalExpenseDisplay.textContent = totalExpense + "円";
                }
            }else if(type === "income"){
                const index = incomes.indexOf(data);
                if(index !== -1){
                incomes.splice(index,1);
                saveData("incomes",incomes);
                totalIncome -= data.amount;
                totalIncomeDisplay.textContent = totalIncome + "円";
                }
            }
            updateBalance();
        });
//支出・収入・差額の表示
        if(type === "expense"){
        totalExpense += data.amount;
        totalExpenseDisplay.textContent = totalExpense + "円";
        expenseList.appendChild(listItem);
    }else if (type === "income"){
        totalIncome += data.amount;
        totalIncomeDisplay.textContent = totalIncome + "円";
        incomeList.appendChild(listItem);
    }
    updateBalance();
}
expenses.forEach(function(data){
    displayData(data,"expense");
});

incomes.forEach(function(data){
    displayData(data,"income");
});

//新規登録処理
expenseForm.addEventListener("submit",function(event){
    event.preventDefault();

    const amount = Number(amountInput.value);
    const date = dateInput.value;
    const memo= memoInput.value;
    const type = typeInput.value;
    
    if(amountInput.value === ""){
        alert("金額を入力してください");
        return;
    }
    if(amount <= 0){
        alert("金額は1円以上を入力してください");
        return;
    }
    if(date === ""){
        alert("日付を入力してください");
        return;
    }
//追加処理
    const expenseData = {
        amount: amount,
        date: date,
        memo: memo
    };

    if(type === "expense"){
        expenses.push(expenseData);
        saveData("expenses",expenses);
    }else if(type === "income"){
        incomes.push(expenseData);
        saveData("incomes",incomes);
    }

    displayData(expenseData,type);

    expenseForm.reset();
});
