const expenseForm = document.getElementById("expenseForm");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const memoInput = document.getElementById("memo");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
// カテゴリ一覧
const expenseCategories = [
    { id: 1, name: "食費" },
    { id: 2, name: "日用品" },
    { id: 3, name: "水道光熱費" },
    { id: 4, name: "通信費" },
    { id: 5, name: "交通費" },
    { id: 6, name: "住居費" },
    { id: 7, name: "娯楽費" },
    { id: 8, name: "医療費" },
    { id: 9, name: "その他" }
];

const incomeCategories = [
    { id: 10, name: "給料" },
    { id: 11, name: "賞与" },
    { id: 12, name: "副収入" },
    { id: 13, name: "その他" }
];
// 区分に応じてカテゴリを切り替える
function updateCategoryOptions() {
    const categories = typeInput.value === "expense"
        ? expenseCategories
        : incomeCategories;

    categoryInput.innerHTML = "";

    categories.forEach(function(category) {
        const option = document.createElement("option");

        option.value = category.id;
        option.textContent = category.name;

        categoryInput.appendChild(option);
    });
}
typeInput.addEventListener("change", updateCategoryOptions);
updateCategoryOptions();
const expenseList = document.getElementById("expenseList");
const incomeList =document.getElementById("incomeList");
const totalExpenseDisplay =document.getElementById("totalExpense");
const totalIncomeDisplay = document.getElementById("totalIncome");
const balanceDisplay = document.getElementById("balance");
let totalExpense = 0;
const expenses = [];
let totalIncome = 0;
const incomes = [];
let editingId = null;
//差額の合計する関数
function updateBalance() {
    const balance = totalIncome - totalExpense;
    balanceDisplay.textContent = balance + "円";
}
//リストの作成
function displayData(data,type){
    const listItem = document.createElement("li");
    data.listItem = listItem;
    function updateListItem(){
        listItem.firstChild.textContent = `${data.date}:${data.memo}${data.amount}円`;
    }
    listItem.appendChild(document.createTextNode(""));
    updateListItem();
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "削除";
    listItem.appendChild(deleteButton);
    const editButton = document.createElement("button");
    editButton.textContent = "編集";
    listItem.appendChild(editButton);
//削除処理
    deleteButton.addEventListener("click",function(){

        fetch(`https://laughing-space-rotary-phone-6vp767qx97r93rp6q-8000.app.github.dev/transactions/${data.id}`,{
            method: "DELETE"
        })
        .then(response =>{
            if(!response.ok){
                throw new Error("削除に失敗しました");
            }

            return response.json();
        })
        .then(result =>{
            console.log("DB削除成功",result);
            listItem.remove();
            if(type === "expense"){
                const index = expenses.indexOf(data);
                if(index !== -1){
                expenses.splice(index,1);
                totalExpense -= data.amount;
                totalExpenseDisplay.textContent = totalExpense + "円";
                }
                }else if(type === "income"){
                const index = incomes.indexOf(data);
                if(index !== -1){
                incomes.splice(index,1);
                totalIncome -= data.amount;
                totalIncomeDisplay.textContent = totalIncome + "円";
                }
                }
            updateBalance();
            })
            .catch(error =>{
                console.error("DB削除エラー",error);
                alert("削除に失敗しました");
            });
        });
//編集処理
    editButton.addEventListener("click",function(){
        editingId = data.id;

        amountInput.value = data.amount;
        dateInput.value = data.date;
        memoInput.value = data.memo;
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
    const categoryId = Number(categoryInput.value);
    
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
        memo: memo,
        category_id: categoryId
    };

    let url = "https://laughing-space-rotary-phone-6vp767qx97r93rp6q-8000.app.github.dev/transactions";
    let method = "POST";

    if(editingId !== null){
        url = `${url}/${editingId}`;
        method = "PUT";
    }

    fetch(url,{
        method: method,
        headers:{
        "Content-Type": "application/json"
        },
        body: JSON.stringify(expenseData)   
    })
    .then(response =>{
        if(!response.ok){
            throw new Error("登録・更新に失敗しました");
        }
        return response.json();
    })
    .then(data =>{
        console.log("保存成功",data);
        if(method === "POST"){
            const saveData ={
                id: data.id,
                date: data.date,
                memo: data.memo,
                amount: data.amount
            };

            if(type === "expense"){
                expenses.push(saveData);
            }else if(type === "income"){
                incomes.push(saveData);
            }

            displayData(saveData,type);
//更新処理
        }else if(method === "PUT"){

            let targetData;

            if(type === "expense"){
                targetData = expenses.find(function(item){
                    return item.id === editingId;
                });
            }else if(type === "income"){
                targetData = incomes.find(function(item){
                    return item.id === editingId;
                });    
            }
            console.log("編集対象:",targetData);

            const difference = amount - targetData.amount;

            targetData.date = date;
            targetData.memo = memo;
            targetData.amount = amount;
            targetData.listItem.firstChild.textContent =
                `${targetData.date}:${targetData.memo}${targetData.amount}円`;

            if(type === "expense"){
                totalExpense += difference;
                totalExpenseDisplay.textContent = totalExpense + "円";
            }else if(type === "income"){
                totalIncome += difference;
                totalIncomeDisplay.textContent = totalIncome + "円";
            }

            updateBalance();
        }
        editingId = null;
        expenseForm.reset();
    })

    .catch(error =>{
        console.error("保存エラー",error);
        alert("登録・更新に失敗しました");
    });
});
//DB取得処理
fetch("https://laughing-space-rotary-phone-6vp767qx97r93rp6q-8000.app.github.dev/db-transactions")
    .then(response => response.json())
    .then(data => {
        console.log("DBから取得したデータ:");
        console.log(data);

        data.forEach(function(transaction){
            const expenseData = {
                id: transaction.id,
                date: transaction.date,
                memo: transaction.memo,
                amount: transaction.amount
            };

            if(transaction.type === "expense"){
                expenses.push(expenseData);
                displayData(expenseData,"expense");

            }else if(transaction.type === "income"){
                incomes.push(expenseData);
                displayData(expenseData,"income");
            }

            

        });
    })
    .catch(error => {
        console.error("DB接続エラー", error);
    });