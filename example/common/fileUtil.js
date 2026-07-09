var	 fileUtil = {

	fileConfig : [],
	fileConfigReset : function(){fileUtil.fileConfig = new Array();},
	//----------------------------
	// InfoFileUtil 객체
	//----------------------------
	init: function() {
		for(var i in fileUtil.fileConfig){
			fileUtil.fn.fileForm(fileUtil.fileConfig[i].targetId);
		}
	},

	// ----------------------------------
	// 처리 메서드가 정의된 객체
	// ----------------------------------
	fn: {
		
		getfileConfigInfo : function(targetId){
			for(var i in fileUtil.fileConfig){
				if(fileUtil.fileConfig[i].targetId == targetId){
					return fileUtil.fileConfig[i];
				}
			}
		},
		
		//파일수
		getFileCnt : function(targetId){
			var count = 0;
			
			$("#"+targetId +" #fileList"+" :input[id=fileChk]").each(function(index) {
				if($(this).val() != 2){
					count++;
				}
			});
			
			return count;
		},

		//한 번에 업로드하는 파일 숫자ex)드래그
		fileNumCheck : function(files, num, targetId){
			
			var count = fileUtil.fn.getFileCnt(targetId);
			
			if(files.length > num || count+1 > num || count + files.length > num){
				$.alert("업로드 가능 파일 수는 " + num + "개 입니다.");
				return false;
			}
		},

		fileForm : function(targetId){
			var fileConfigInfo = fileUtil.fn.getfileConfigInfo(targetId);
			var input ='';
			
			if($("#"+targetId+" #frm").length == 0){
				if(fileConfigInfo.addButtonYn == "Y"){
					input += '<form id="frm" method="post" enctype="multipart/form-data">';
					input += '</form>';
					
				}
				
				if(fileConfigInfo.viewType == "1"){ //1==list, 2==thumb
					$("#"+targetId).addClass('list');
					
					input += '<ul id="fileList" class="file-list-wrap">';
					input += '</ul>';
				}else{
					$("#"+targetId).addClass('thumb');
//					input += '<div class="file-imgInfo mt-2">1mb 이하의 jpg, jpeg, png gif 파일만 등록 가능 / 660 X 212(px)</div>';
					
					input += '<ul id="fileList" class="mt-2 mb-2">';
					input += '</ul>';
				}
				
				$("#"+targetId).append(input);
				
				fileUtil.fn.fileFormReset(targetId);

			}
		},

		fileFormReset : function(targetId){
			$("#"+targetId+" #frm").empty();
			
			var input ='';
			input += '<label class="btn-file" for="btn_'+targetId+'">파일 선택';
			input += '<input class="btn-visual-hidden" id="btn_'+targetId+'" type="file" multiple onchange="fileUtil.fn.setFileInput(this, \''+targetId+'\');">';
			input += '</label>';
		
			$("#"+targetId+" #frm").html(input);
		},

		setFileInput : function(files, targetId){
			var fileConfigInfo = fileUtil.fn.getfileConfigInfo(targetId);
			
			// file size 
			var maxSize  = 100 * 1024 * 1024	//100MB
			var fileSize = 0;
			
			// 브라우저 확인
			var browser=navigator.appName;
			
			var filePath = files.value;

			if(!cmmUtil.isEmpty(filePath)){
				//파일 갯수 체크
				if(fileUtil.fn.fileNumCheck(files.files, fileConfigInfo.fileCheckNum, targetId) == false){
					fileUtil.fn.fileFormReset(targetId);
					return false;
				};
				
				for(var i=0; i<files.files.length; i++){
					var fileName = files.files[i].name;
					var getExtension =  fileUtil.fn.getExtension(fileName);
					
					// 1==isImage , 2==isDoc , 4==AllFile
					if(fileUtil.fn.extensionCheck(fileConfigInfo.fileCheckType, getExtension) == false){
						$.alert("업로드 가능한 확장자가 아닙니다.");
						fileUtil.fn.fileFormReset(targetId);
						return false;
					};
					
					// 익스플로러일 경우
					if (browser=="Microsoft Internet Explorer")
					{
						var oas = new ActiveXObject("Scripting.FileSystemObject");
						fileSize = oas.getFile( files.value ).size;
					}
					// 익스플로러가 아닐경우
					else
					{
						fileSize = files.files[i].size;
					}
					
					if(fileSize > maxSize)
					{
						$.alert("파일 사이즈는 100MB 이내로 가능합니다.");
						fileUtil.fn.fileFormReset(targetId);
						return;
					}
				}
				
				var fd = fileUtil.fn.sendFileToForm(files.files);
				
				var fileList = fileUtil.fn.sendFileToServer(fd, "/sy/fileUpload.do", fileConfigInfo);
				if(cmmUtil.isEmpty(fileList.resultCode)){
					// 에러코드가 비어있을 경우 업로드 리스트 출력
					fileUtil.fn.drawFileList(fileList, targetId);
				}
			}
		},
		
		/** FormData 생성하여 추가
		 */
		sendFileToForm : function (files) {
			 var fd = new FormData();
				for (var i = 0; i < files.length; i++){
					 fd.append('file', files[i]);
				}
				return fd;
		 },

 		/**temp 폴더에 파일 업로드
		 FormData, 업로드 url, temp폴더이름
		 */
		 sendFileToServer : function (fd, url, fileConfigInfo) {

			fd.append("atachFileGcd", fileConfigInfo.atachFileGcd);
			 
			if(fileConfigInfo.fileCheckType==1){
				fd.append("type", "image");
 			}else if(fileConfigInfo.fileCheckType==2){
 				fd.append("type", "doc");
 			}else if(fileConfigInfo.fileCheckType==3){
 				fd.append("type", "all");
			}
			 
			var data;
			$.ajax({
				url: url,
				type: "POST",
				beforeSend : function(ajaxHeader){
					ajaxHeader.setRequestHeader("httpIntegration", "Y");
				},			
				contentType:false,
				processData: false,
				data: fd,
				async: false,
				success: function(resJSON, resCode, request){
					data = resJSON;
					
					if(!cmmUtil.isEmpty(data.resultCode)){
						var errMsg = (data.resultMessage == '') ? "처리 중 오류가 발생했습니다." : data.resultMessage;
						$.alert(errMsg);
					}
				},
 				error : function(XMLHttpRequest, textStatus, errorThrown){
 					$.alert(XMLHttpRequest.responseJSON.message);
				},
			 });
			 return data;
		 },

		//파일 리스트
		drawFileList : function(data, targetId) {
			// 업무 JSP 영역의 첨부파일 설정정보
			var fileConfigInfo = fileUtil.fn.getfileConfigInfo(targetId);
			
			var html = "";
		 	for(var i in data){
		 		var uid = fileUtil.fn.getUid();
		 		
				html +='<li id="fileInfo_'+uid +'">';
				var fnDown = 'fileUtil.fn.download(\''+data[i].atachFileSeq+'\', '+data[i].sno+', \''+data[i].atachFileGcd+'\', \''+data[i].savFileNm+'\', \''+data[i].orgFileNm+'\');';
				if(fileConfigInfo.viewType == '1'){
					// 파일 노출 형태 ( 리스트 )
					
					// 파일 다운 펑션 : fnDown
					// 파일 오리지널 이름 : data[i].orgFileNm
					// 파일 사이즈를 노출 할시 사용 : fileUtil.fn.byteConvertor(data[i].fileSize);
					html +=	'<a class="file-name" href="#" alt="'+data[i].orgFileNm+'" onClick="javascript:'+fnDown+'">'+data[i].orgFileNm+'</a>';
					html +=	'<span class="file-size">'+fileUtil.fn.byteConvertor(data[i].fileSize)+'</span>';
					
					if(fileConfigInfo.delButtonYn == 'Y'){
						html +=	'<span class="file-delBtn" onClick="fileUtil.fn.setFileDelete(event, \''+uid+'\', \''+data[i].savFileNm+'\', \''+targetId+'\')"></span>';
					}
					
				}else{
					// 파일 노출 형태 ( 썸네일 )
					var imgUrl = "";
					if(cmmUtil.nvl(data[i].sno, 0) > 0){
						imgUrl = '/sy/fileView/fileData.do?data='+encodeURI(JSON.stringify(data[i]));
					}else{
						imgUrl = '/sy/tempFileView/'+data[i].savFileNm;
					}
					
					html += '<img class="epsdImg" src="'+imgUrl+'" alt="" onClick="'+fnDown+'">';
					html += '<div>';
					if(fileConfigInfo.delButtonYn == 'Y'){
						html += '	<span class="ico_delete" onClick="fileUtil.fn.setFileDelete(event, \''+uid+'\', \''+data[i].savFileNm+'\', \''+targetId+'\')">삭제버튼</span>';
					}
					html += '</div>';
				}

				html +='<input type="hidden" id="orgFileNm"  value="'+data[i].orgFileNm+'" />';
				html +='<input type="hidden" id="savFileNm"  value="'+data[i].savFileNm+'" />';
				html +='<input type="hidden" id="fileSize"  value="'+data[i].fileSize+'" />';
				html +='<input type="hidden" id="fileExtns"  value="'+data[i].fileExtns+'" />';
				html +='<input type="hidden" id="atachFileGcd"  value="'+data[i].atachFileGcd+'" />';
//				html +='<input type="hidden" id="fileSavPath"  value="'+data[i].fileSavPath+'" />';
				html +='<input type="hidden" id="atfileAtchExpln"  value="'+fileConfigInfo.atfileAtchExpln+'" />';
				if(cmmUtil.nvl(data[i].sno, 0) > 0){
					html +='<input type="hidden" id="fileChk" value="1" >';	//파일상태 0:추가한파일, 1:조회한파일, 2:삭제할파일
					html +='<input type="hidden" id="sno"  value="'+data[i].sno+'" />';
				}else{
					html +='<input type="hidden" id="fileChk" value="0" >';	//파일상태 0:추가한파일, 1:조회한파일, 2:삭제할파일
					html +='<input type="hidden" id="sno"  value="0" />';
				}
				html +='</li>';
			}
		 	
		 	fileUtil.fn.fileFormReset(targetId);
		 	$("#"+targetId+" #fileList").append(html);
		},
		
		//저장할 파일 목록
		getSaveFileList : function(targetId){
			var fileConfigInfo = fileUtil.fn.getfileConfigInfo(targetId);
			var fileList = new Array();
			
			for(var i=0;i<	$("#"+fileConfigInfo.targetId+" #fileList > li").length ;i++){
				var fileInfo = new Object();
				var tmpInfo = $("#"+fileConfigInfo.targetId+" #fileList > li").eq(i);
				var fileChk = tmpInfo.find("input[id='fileChk']").val();
				
				fileInfo['atachFileSeq']		= cmmUtil.nvl(fileConfigInfo.atachFileSeq, '');
				fileInfo['sno']				= tmpInfo.find("input[id='sno']").val();
//				fileInfo['fileSavPath']		= tmpInfo.find("input[id='fileSavPath']").val();
				fileInfo['atachFileGcd']	= tmpInfo.find("input[id='atachFileGcd']").val();
				fileInfo['orgFileNm']		= tmpInfo.find("input[id='orgFileNm']").val();
				fileInfo['savFileNm']		= tmpInfo.find("input[id='savFileNm']").val();
				fileInfo['fileExtns']		= tmpInfo.find("input[id='fileExtns']").val();
				fileInfo['fileSize']		= tmpInfo.find("input[id='fileSize']").val();
				fileInfo['fileChk']			= tmpInfo.find("input[id='fileChk']").val();
				fileInfo['atfileAtchExpln']			= tmpInfo.find("input[id='atfileAtchExpln']").val();
				
				fileList.push(fileInfo);
			}
			
			return fileList;
		},
		getStrDownUrlToDir : function(downloadUrl, downType, savFileNm, orgFileNm) {
			return 'fileUtil.fn.downloadToDir(\''+downloadUrl+'\', \''+downType+'\', \''+savFileNm+'\', \''+orgFileNm+'\');';
		},
		//파일 조회 ( 파일첨부 공통 테이블을 사용하지않는 업무 별 첨부파일 작업 )
		getFileListToDir : function(data, targetId, downloadUrl){
			// 업무 JSP 영역의 첨부파일 설정정보
			var fileConfigInfo = fileUtil.fn.getfileConfigInfo(targetId);
			
			var html = "";
		 	for(var i in data){
		 		var uid = fileUtil.fn.getUid();
		 		
				html +='<li id="fileInfo_'+uid +'">';
				// (downUrl, downloadType, savFileNm, orgFileNm)
				// 다운로드
				var fnDown = fileUtil.fn.getStrDownUrlToDir(downloadUrl,'1',data[i].savFileNm,data[i].orgFileNm);
				if(fileConfigInfo.viewType == '1'){
					// 파일 노출 형태 ( 리스트 )
					
					// 파일 다운 펑션 : fnDown
					// 파일 오리지널 이름 : data[i].orgFileNm
					// 파일 사이즈를 노출 할시 사용 : fileUtil.fn.byteConvertor(data[i].fileSize);
					html +=	'<a class="file-name" href="#" alt="'+data[i].orgFileNm+'" onClick="javascript:'+fnDown+'">'+data[i].orgFileNm+'</a>';
					html +=	'<span class="file-size">'+fileUtil.fn.byteConvertor(data[i].fileSize)+'</span>';
					
					if(fileConfigInfo.delButtonYn == 'Y'){
						html +=	'<span class="file-delBtn" onClick="fileUtil.fn.setFileDelete(event, \''+uid+'\', \''+data[i].savFileNm+'\', \''+targetId+'\')"></span>';
					}
					
				}else{
					// 파일 노출 형태 ( 썸네일 )
					var imgUrl = "";
//					if(cmmUtil.nvl(data[i].sno, 0) > 0){
//						imgUrl = '/sy/fileView/fileData.do?data='+encodeURI(JSON.stringify(data[i]));
						const imgObj = data[i];
						imgObj.downType = "2";
						imgUrl = downloadUrl+cmmUtil.paramToGetStr(imgObj);
//					}else{
//						imgUrl = '/sy/tempFileView/'+data[i].savFileNm;
//					}
					
					html += '<img class="epsdImg" src="'+imgUrl+'" alt="" onClick="javascript:'+fnDown+'">';
					html += '<div>';
					if(fileConfigInfo.delButtonYn == 'Y'){
						html += '	<span class="ico_delete" onClick="fileUtil.fn.setFileDelete(event, \''+uid+'\', \''+data[i].savFileNm+'\', \''+targetId+'\')">삭제버튼</span>';
					}
					html += '</div>';
				}

				html +='<input type="hidden" id="orgFileNm"  value="'+data[i].orgFileNm+'" />';
				html +='<input type="hidden" id="savFileNm"  value="'+data[i].savFileNm+'" />';
				html +='<input type="hidden" id="fileSize"  value="'+data[i].fileSize+'" />';
//				html +='<input type="hidden" id="fileExtns"  value="'+data[i].fileExtns+'" />';
//				html +='<input type="hidden" id="atachFileGcd"  value="'+data[i].atachFileGcd+'" />';
//				html +='<input type="hidden" id="fileSavPath"  value="'+data[i].fileSavPath+'" />';
//				html +='<input type="hidden" id="atfileAtchExpln"  value="'+fileConfigInfo.atfileAtchExpln+'" />';
//				if(cmmUtil.nvl(data[i].sno, 0) > 0){
					html +='<input type="hidden" id="fileChk" value="1" >';	//파일상태 0:추가한파일, 1:조회한파일, 2:삭제할파일
//					html +='<input type="hidden" id="sno"  value="'+data[i].sno+'" />';
//				}else{
//					html +='<input type="hidden" id="fileChk" value="0" >';	//파일상태 0:추가한파일, 1:조회한파일, 2:삭제할파일
//					html +='<input type="hidden" id="sno"  value="0" />';
//				}
				html +='</li>';
			}
		 	
		 	fileUtil.fn.fileFormReset(targetId);
		 	$("#"+targetId+" #fileList").append(html);
		},
		//파일 조회
		getFileList : function(atachFileSeq, targetId){
			var fileConfigInfo = fileUtil.fn.getfileConfigInfo(targetId);
			
			if(!cmmUtil.isEmpty(atachFileSeq)){
				fileConfigInfo.atachFileSeq = atachFileSeq;
				
				var option = {
					method: "GET",
					async : true
				}
				var param = {
					"atachFileSeq" : atachFileSeq,
					"atachFileGcd" : fileConfigInfo.atachFileGcd,
				};
				
				$("#"+fileConfigInfo.targetId+" #atachFileSeq").val(atachFileSeq);
				
				ajaxUtil.sendHttpJson(param, '/sy/getFileList.do', option, function(code, msg, data){
					fileUtil.fn.drawFileList(data, fileConfigInfo.targetId);
					
				});
			}
		},

		/** 데이터만 불러오기 */
		getFileListData : function(atachFileSeq, atachFileGcd){
			var rtnData = new Array();
			
			var option = {
				method: "GET",
				async : false
			}
			var param = {
				"atachFileSeq" : atachFileSeq,
				"atachFileGcd" : atachFileGcd,
			};
			
			ajaxUtil.sendHttpJson(param, '/sy/getFileList.do', option, function(code, msg, data){
				rtnData = data;
			});
			
			return rtnData;
		},

		//파일삭제
		setFileDelete : function(event, uid, savFileNm, targetId){
			// 다운로드 버튼 클릭 이벤트로 전파되는 현상 방지
			event.stopPropagation();
			
			//파일상태 0:추가한파일, 1:조회한파일, 2:삭제할파일
			var fileChk = $("#fileInfo_"+uid+" > #fileChk").val();
			
			if(fileChk == 0){
				// 첨부파일 테이블에 저장하지 않은 경우
				
				var fileConfigInfo = fileUtil.fn.getfileConfigInfo(targetId);
				
				if(fileConfigInfo.fileCheckType == 6){
					$("#fileInfo_"+uid).remove();
				}else {
					var option = {
						method: "DELETE",
						async : false
					}
					var param = {
							"savFileNm"			: savFileNm
					};
					
					ajaxUtil.sendHttpJson(param, '/sy/tempFileDelete.do', option, function(code, msg, data){
						$("#fileInfo_"+uid).remove();
					});
				}
				
			}else{
				// 첨부파일 테이블에 저장한 경우
				$("#fileInfo_"+uid+" #fileChk").val("2"); // 삭제 상태
				$("#fileInfo_"+uid).hide();
			}

		},
		
		//첨부파일 전체 보기 모드
		setFileViewModeAll : function(){
			$(".filebox").css("background","#fafafa");
			$(".filebox #divFake").remove();
			$(".filebox :button").remove();
			for(var i in fileUtil.fileConfig){
				fileUtil.fileConfig[i].delButtonYn = 'N';
				fileUtil.fileConfig[i].addButtonYn = 'N';
			}
		},
		
		//특정 첨부파일 보기 모드
		setFileViewMode : function(targetId){
			$("#"+targetId).css("background","#fafafa");
			$("#"+targetId+" #divFake").remove();
			$("#"+targetId+".filebox :button").remove();
			for(var i in fileUtil.fileConfig){
				if(fileUtil.fileConfig[i].targetId == targetId){
					fileUtil.fileConfig[i].delButtonYn = 'N';
					fileUtil.fileConfig[i].addButtonYn = 'N';
					continue;
				}
			}
		},

		//파일 다운로드
		downloadToDir :  function(downUrl, downType, savFileNm, orgFileNm){
			var downUrl = downUrl;
			var param = {
				"savFileNm" : savFileNm,
				"orgFileNm" : orgFileNm,
				"downType" : downType
			};
			
			var str = Object.keys(param).map(function(key){ 
			  return encodeURIComponent(key) + '=' + encodeURIComponent(param[key]); 
			}).join('&');
		
			$.ajax({
				url:downUrl,
				type:'GET',
				data:param,
				async:false,
				sendDataType:"json",
				success: function(data) {
					
					if(!cmmUtil.isEmpty(data.resultCode)){
						var errMsg = (data.resultMessage == '') ? "처리 중 오류가 발생했습니다." : data.resultMessage;
						$.alert(errMsg);
					}else{
						location.href=downUrl+"?"+str;
					}
				},
				error : function(XMLHttpRequest, textStatus, errorThrown){
					$.alert(XMLHttpRequest.responseJSON.message);
				},
			});
		},
		
		//파일 다운로드
		download :  function(atachFileSeq, sno, atachFileGcd, savFileNm, orgFileNm){
			var downUrl = "/sy/fileDownload.do";
			var param = {
					"atachFileSeq" : atachFileSeq,
					"sno" : sno,
					"atachFileGcd" : atachFileGcd,
					"savFileNm" : savFileNm,
					"orgFileNm" : orgFileNm,
				};
			
			var str = Object.keys(param).map(function(key){ 
			  return encodeURIComponent(key) + '=' + encodeURIComponent(param[key]); 
			}).join('&');
		
			$.ajax({
				url:downUrl,
				type:'GET',
				data:param,
				async:false,
				sendDataType:"json",
				success: function(data) {
					
					if(!cmmUtil.isEmpty(data.resultCode)){
						var errMsg = (data.resultMessage == '') ? "처리 중 오류가 발생했습니다." : data.resultMessage;
						$.alert(errMsg);
					}else{
						location.href=downUrl+"?"+str;
					}
				},
				error : function(XMLHttpRequest, textStatus, errorThrown){
					$.alert(XMLHttpRequest.responseJSON.message);
				},
			});
		},
		
		getImgSrc : function(gbn, downType, savFileNm, orgFileNm, fileSavPath) {
			var downUrl = "/sy/getFileDownload.do";
			var param = {
				"savFileNm" : savFileNm,
				"orgFileNm" : orgFileNm,
				"downType" : downType,
				"gbn" : gbn,
				"fileSavPath" : fileSavPath,
			};

			var str = Object.keys(param).map(function(key){ 
			  return encodeURIComponent(key) + '=' + encodeURIComponent(param[key]); 
			}).join('&');
			
			return downUrl+"?"+str;
		},

		getImgSrcUrl : function(gbn, downType, savFileNm, orgFileNm, fileSavPath) {
			var location = window.location.host;
			//var location = "dpo.dhlottery.co.kr";
			var imgSrcUrl = "https://" + location + "/winImages";

			if(gbn == "mainBnr") {
				//imgSrcUrl += "/contents/ptl/uploads/event/main_banner/";
				return fileSavPath ? imgSrcUrl += fileSavPath : null;
			}
			else if(gbn == "event") {
				//imgSrcUrl += "/contents/ptl/uploads/event/";
				return fileSavPath ? imgSrcUrl += fileSavPath : null;
			}
			else if(gbn == "img") {
				//imgSrcUrl += "	/contents/ptl/uploads/board/content/";
				//imgSrcUrl += "/img/board/content/";
				return fileSavPath ? imgSrcUrl += fileSavPath : null;
			}
			else if(gbn == "ptlwnshpmngdir") {
				//imgSrcUrl += "/contents/ptl/uploads/lotwork/printlotto/";
				return fileSavPath ? imgSrcUrl += fileSavPath : null;
			}
			else if(gbn == "wnrItvw") {
				//imgSrcUrl += "/contents/ptl/uploads/board/highwin/";
				return fileSavPath ? imgSrcUrl += fileSavPath : null;
			}
			else if(gbn == "hpnsrlt") {
				//imgSrcUrl += "/contents/ptl/uploads/happy/";
				return fileSavPath ? imgSrcUrl += fileSavPath : null;
			}
			else if(gbn == "star") {
				return fileSavPath ? imgSrcUrl += fileSavPath + "/" : null;
			}

			return savFileNm ? imgSrcUrl + savFileNm : null;
		},
		
		//파일 사이즈
		byteConvertor : function(bytes) {
			var s = ['bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
			var e = Math.floor(Math.log(bytes)/Math.log(1024));
			if(e >= s.length) e = s.length - 1;//s의 마지막 단위로 표시할 수 없이 크다면, 마지막 단위로 처리
			if(e == "-Infinity") return "0 " + s[0];
			else return (bytes/Math.pow(1024, Math.floor(e))).toFixed(2)+" "+s[e];
		},
		
		//파일 확장자
		getExtension : function(filename)
		{
			var parts = filename.split('.');
			return parts[parts.length - 1];
		},

		//파일 확장자 체크
		extensionCheck : function(extensionFunc, getExtension){
			if(extensionFunc==1){
				return fileUtil.fn.isImage(getExtension);
			}else if(extensionFunc==2){
				return fileUtil.fn.isDoc(getExtension);
			}else if(extensionFunc==3){
				return fileUtil.fn.AllFile(getExtension);
			}
		},

		//이미지 파일인지 확인
		isImage : function(filename)
		{
			var ext = this.getExtension(filename);
			switch (ext.toLowerCase()) {
			case 'jpg':
			case 'gif':
			case 'bmp':
			case 'png':
			case 'jpeg':
				//etc
				return true;
			}
			return false;
		},

		//문서 파일인지 확인
		isDoc : function(filename)
		{
			var ext = this.getExtension(filename);
			switch (ext.toLowerCase()) {
			case 'pdf':
			case 'doc':
			case 'docx':
			case 'xlsx':
			case 'xls':
			case 'txt':
			case 'ppt':
			case 'pptx':
			case 'zip':
			case 'hwp':
				
			case 'csv':
				// etc
				return true;
			}
			return false;
		},

		//첨부가능한 모든파일
		AllFile : function(filename)
		{
			var ext = this.getExtension(filename);
			switch (ext.toLowerCase()) {
			
			case 'jpg':
			case 'gif':
			case 'bmp':
			case 'png':
			case 'jpeg':
				
			case 'pdf':
			case 'doc':
			case 'docx':
			case 'xlsx':
			case 'xls':
			case 'txt':
			case 'ppt':
			case 'pptx':
			case 'zip':
			case 'hwp':
			case 'apk':
			case 'jar':
			case 'tgz':
			case 's37':
				
			case 'csv':
			case 'dat':
				
				// etc
				return true;
			}
			return false;
		},
		
		getUid : function()
		{
			function s4() {
			  return ((1 + Math.random()) * 0x10000 | 0).toString(16).substring(1);
			}
			return s4() + s4() + '-' + s4() + '-' + s4() + '-' + s4() + '-' + s4() + s4() + s4();
		},
		excelUpload : function(id)
		{
		 	$('#'+id).change(function(v){
				fileUtil.fn.excelUploadChange();
			});
		 	$('#'+id).click(function(v){
		 		fileUtil.fn.excelUploadClick();
		 	});
		},
		
		excelUploadClick : function()
		{
			document.body.onfocus = fileUtil.fn.excelUploadFocus
		},
		
		excelUploadFocus : function()
		{
			document.body.onfocus = null
		},
		
		excelUploadChange : function()
		{
			var input = event.target;
			const fileExtension = input.files[0].name.split(".")[1].toUpperCase();
			var reader = new FileReader();

			var rows = new Object();
			reader.onload = function (e) {
				var binary = "";
				var bytes = new Uint8Array(reader.result);
				
				if(["XLSX","XLS"].includes(fileExtension)){
					var length = bytes.byteLength;
					for (var i = 0; i < length; i++) {
						binary += String.fromCharCode(bytes[i]);
					}
				}else if("CSV" === fileExtension) {
					binary = e.target.result;
				}
				
				var workBook = XLSX.read(binary, { type: 'binary' });
				workBook.SheetNames.forEach(function (sheetName) {
					//console.log('SheetName: ' + sheetName);
					if(cmmUtil.isEmpty(rows)){	//첫번째 시트인지 확인
						//console.log(workBook.Sheets[sheetName]);
						rows = XLSX.utils.sheet_to_json(workBook.Sheets[sheetName]);
					}
				})
				
				// 브라우저 확인
				var browser=navigator.appName;
				
				// 익스플로러일 경우
				if (browser=="Microsoft Internet Explorer"){
					$(input).replaceWith($("#filename").clone(true) ); 
				} else { 
					$(input).val(""); 
				}
				excelUploadCallBack(rows);
			};
			try{
				if(["XLSX","XLS"].includes(fileExtension)) reader.readAsArrayBuffer(input.files[0]);
				else if("CSV" === fileExtension) reader.readAsText(input.files[0],"euc-kr");
			}catch(error){
//				console.log("file util err : reader.readAsArrayBuffer");
                $.alert("업로드 가능한 확장자가 아닙니다.");
			}
		},
		excelUploadByDocForm : function(id)
		{
		 	$('#'+id).change(function(v){
				fileUtil.fn.excelUploadChangeByDocForm();
			});
		 	$('#'+id).click(function(v){
		 		fileUtil.fn.excelUploadClick();
		 	});
		},
		excelUploadChangeByDocForm : function()
		{
			var input = event.target;
			const fileExtension = input.files[0].name.split(".")[1].toUpperCase();
			var reader = new FileReader();
			var returnArr = new Array();
			
			reader.onload = function (e) {
				var binary = "";
				var bytes = new Uint8Array(reader.result);
				
				if(["XLSX","XLS"].includes(fileExtension)){
					var length = bytes.byteLength;
					for (var i = 0; i < length; i++) {
						binary += String.fromCharCode(bytes[i]);
					}
				}else if("CSV" === fileExtension) {
					binary = e.target.result;
				}
				
				var workBook = XLSX.read(binary, { type: 'binary' });
				workBook.SheetNames.forEach(function (sheetName) {
					if( returnArr.length <= 0 || returnArr == null ){	//첫번째 시트인지 확인
						//var formBeginRow = ( typeof $("#srchFormBeginRow").val() != "undefined" ) ? $("#srchFormBeginRow").val() : "1";
						var formBeginRow = 1;
						var colArr = Object.keys(workBook.Sheets[sheetName]);
						for(var colNum = 0; colNum < colArr.length; colNum++){
							var colRow = colArr[colNum].replace(/[^0-9]/g,'');		// 숫자만 추출
							//if( colRow == formBeginRow ){
								var returnObj = {
									key :  colArr[colNum],									// 엑셀 열 키 (예시 : A1,B1... )
									value :  workBook.Sheets[sheetName][colArr[colNum]].v	// 필드명
								}
								returnArr.push(returnObj); 
							//}
						}
						
					}
				})
				
				// 브라우저 확인
				var browser=navigator.appName;
				// 익스플로러일 경우
				if (browser=="Microsoft Internet Explorer"){
					$(input).replaceWith($("#filename").clone(true) ); 
				} else { 
					$(input).val(""); 
				}
				excelUploadCallBack(returnArr);
			};
			try{
				if(["XLSX","XLS"].includes(fileExtension)) reader.readAsArrayBuffer(input.files[0]);
				else if("CSV" === fileExtension) reader.readAsText(input.files[0],"euc-kr");
			}catch(error){
//				console.log("file util err : reader.readAsArrayBuffer");
                $.alert("업로드 가능한 확장자가 아닙니다.");
			}
		}
	}
};
