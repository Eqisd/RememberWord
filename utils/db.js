const dbName='word';
// const dbPath='/sdcard/Download/word.db'
const dbPath='/storage/emulated/0/Download/word.db'
// const dbPath='/storage/emulated/0/Android/data/io.dcloud.HBuilder/apps/HBuilder/doc/word.db'

export default{
	createDatabase(){
		let isOpen=plus.sqlite.isOpenDatabase({
			name:dbName,
			path:dbPath
		});
		
		if(isOpen){
			console.log('数据库已打开');
			return Promise.resolve();			
		}else{
			console.log('数据库不存在，创建中...');
		}
				
				
		return new Promise((resolve,reject)=>{
			plus.sqlite.openDatabase({
				name:dbName,
				path:dbPath,
				success:resolve,
				error:reject,
				});
		});
	},
	
	selectSql(sql){
		console.log('查询',sql);
		return new Promise((resolve,reject)=>{
			plus.sqlite.selectSql({
				name:dbName,
				sql,
				success:resolve,
				fail:err=>reject(err),
			});
		});
			
	},
	
	executeSql(sql){
		console.log('执行',sql);
		return new Promise((resolve,reject)=>{
			plus.sqlite.executeSql({
				name:dbName,
				sql,
				success:resolve,
				fail:err=>reject(err),
			});
		});
			
	}
		
	
}

