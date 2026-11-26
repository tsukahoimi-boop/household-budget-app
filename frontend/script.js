const expenseForm = document.getElementById("expenseForm");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const memoInput = document.getElementById("memo");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const API_URL = "https://laughing-space-rotary-phone-6vp767qx97r93rp6q-8000.app.github.dev";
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
let editingType = null;
//差額の合計する関数
function updateBalance() {
    const balance = totalIncome - totalExpense;
    balanceDisplay.textContent = balance + "円";
}
// 合計金額と差額を画面に反映する関数
function updateTotalDisplay() {
    totalExpenseDisplay.textContent = totalExpense + "円";
    totalIncomeDisplay.textContent = totalIncome + "円";
    updateBalance();
}
//支出・収入の合計を計算する
function calculateTotal(data, type, method) {
    if(type === "expense"){
        if(method === "add"){
            totalExpense += data.amount;
        }else if(method === "subtract"){
            totalExpense -= data.amount;
        }
    }else if(type === "income"){
        if(method === "add"){
            totalIncome += data.amount;
        }else if(method === "subtract"){
            totalIncome -= data.amount;
        }
    }
}
//リストの作成
function displayData(data,type){
    const listItem = document.createElement("li");
    data.listItem = listItem;
    data.updateListItem = function(){
        const memoText = data.memo ? `/${data.memo}`:"";

        listItem.firstChild.textContent = `${data.date}:${data.category}${memoText}/${data.amount.toLocaleString()}円`;
    }
    listItem.appendChild(document.createTextNode(""));
    data.updateListItem();
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "削除";
    listItem.appendChild(deleteButton);
    const editButton = document.createElement("button");
    editButton.textContent = "編集";
    listItem.appendChild(editButton);
//削除処理
    deleteButton.addEventListener("click",function(){

        fetch(`${API_URL}/transactions/${data.id}`,{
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
            const targetArray = data.type === "expense" ? expenses : incomes;
            const index = targetArray.indexOf(data);

            if(index !== -1){
                targetArray.splice(index,1);
                calculateTotal(data,data.type,"subtract");
            }
            updateTotalDisplay();
            })
            .catch(error =>{
                console.error("DB削除エラー",error);
                alert("削除に失敗しました");
            });
        });
//編集処理
    editButton.addEventListener("click",function(){
        editingId = data.id;
        editingType = data.type;

        typeInput.value = data.type;
        updateCategoryOptions();
        categoryInput.value = data.category_id;

        amountInput.value = data.amount;
        dateInput.value = data.date;
        memoInput.value = data.memo;
    });
    
//支出・収入・差額の表示
    calculateTotal(data,type,"add");
    if(type === "expense"){
        expenseList.appendChild(listItem);
    }else if (type === "income"){
        incomeList.appendChild(listItem);
    }
    updateTotalDisplay();
}

//新規登録処理
expenseForm.addEventListener("submit",function(event){
    event.preventDefault();

    const amount = Number(amountInput.value);
    const date = dateInput.value;
    const memo= memoInput.value;
    const type = typeInput.value;
    const typeChanged = editingType !== null && editingType !== type;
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

    let url = `${API_URL}/transactions`;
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
                amount: data.amount,
                category: data.category,
                category_id: categoryId,
                type: type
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

            if(editingType === "expense"){
                targetData = expenses.find(item => item.id === editingId);
            }else if(editingType === "income"){
                targetData = incomes.find(item => item.id === editingId)
                }

            console.log("編集対象:",targetData);
            if(!targetData){
                throw new Error("編集対象が見つかりません");
            }

            if(typeChanged){
                if(editingType === "expense"){
                    const index = expenses.findIndex(item => item.id === editingId);
                    if(index !== -1){
                        expenses.splice(index,1)
                    }
                }else if(editingType === "income"){
                    const index = incomes.findIndex(item => item.id === editingId);
                    if(index !== -1){
                        incomes.splice(index,1);
                    }
                }

                if(type === "expense"){
                    expenses.push(targetData);
                }else if(type === "income"){
                    incomes.push(targetData);
                }
            }

            const oldAmount = targetData.amount;
            const difference = amount - targetData.amount;

            targetData.date = date;
            targetData.memo = memo;
            targetData.amount = amount;
            targetData.category_id = categoryId;
            targetData.category = categoryInput.options[
                categoryInput.selectedIndex
            ].textContent;
            targetData.type = type;
            if(typeChanged){
                if(type === "expense"){
                    expenseList.appendChild(targetData.listItem);
                }else if(type === "income"){
                    incomeList.appendChild(targetData.listItem);
                }
            }

            targetData.updateListItem();

            if(typeChanged){
                if(editingType === "expense"){
                    totalExpense -= oldAmount;
                    totalIncome += amount;
                }else if(editingType === "income"){
                    totalIncome -= oldAmount;
                    totalExpense += amount; 
                }
            }else{
                if(type === "expense"){
                    totalExpense += difference;
                }else if(type === "income"){
                    totalIncome += difference;
                }
            }

            updateTotalDisplay();
        }

        editingId = null;
        editingType = null;
        expenseForm.reset();
        updateCategoryOptions();
    })

    .catch(error =>{
        console.error("保存エラー",error);
        alert("登録・更新に失敗しました");
    });
});
//DB取得処理
fetch(`${API_URL}/db-transactions`)
    .then(response => response.json())
    .then(data => {
        console.log("DBから取得したデータ:");
        console.log(data);

        data.forEach(function(transaction){
            const expenseData = {
                id: transaction.id,
                date: transaction.date,
                memo: transaction.memo,
                amount: transaction.amount,
                type: transaction.type,
                category: transaction.category,
                category_id: transaction.category_id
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