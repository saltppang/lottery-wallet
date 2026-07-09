/**
 ----------------------------------------------------------------------------
@ 파일명: msgUtil.js 
@ 프로그램명: 메시지 공통 javascript
@ 작성일: 2024.02.07
@ 작성자: 조형근
----------------------------------------------------------------------------
*/

/**
 * alert message 
 */
$.alert = function(){
	$(this).blur();
	var msg=arguments[0];
	var fnDone=arguments[1];
	var code=arguments[2];
	var opt=arguments[3];
	msg = msg.replace(/\n/gi, "<br>");
	msg = msg.replaceAll("&lt;br/&gt;","<br/>");
	//$(`[data-return="${returnId}"]`).focus().removeAttr('data-return');
	
	if(opt) {
		if(opt.isStatic){
			// 백드롭 클릭 Close 방지여부
			//msgLayer.attr("data-coreui-backdrop", "static");
		}
	}

	var newMsgId = $(".popup-wrap.on.msgPop").length + 1;
	var layer = '<div class="popup-wrap on msgPop" id="msgPop_'+newMsgId+'">';
	
	layer += '<div class="popup-bg over msgPop"></div>';			
	layer += '<div class="pop-up">';
	
	/* 
	팝업 종류 총 4가지
	1. 가로 800px + 높이 고정 : <div class="pop-up-wrapper h-lg">
	2. 가로 600px : <div class="pop-up-wrapper w-sm">
	3. 가로 800px + 높이 비고정(내용 적을시) : <div class="pop-up-wrapper">
	4. 가로 380px : <div class="pop-up-wrapper w-alert">
	*/
	
	layer += 	'<div class="pop-up-wrapper w-alert msgPop" role="alertdialog" aria-modal="true">';
	layer += 		'<div class="pop-head">';
	layer += 			'<div class="pop-head-tit" tabindex="0">';
	layer += 				'알림';
	layer += 			'</div>';
	layer += 			'<button class="btn-pop-close btnAlertClose" aria-label="닫기">';
	layer += 				'<img src="/resources/img/icon/icon-pop-close.svg" alt="" aria-hidden="true">';
	layer += 			'</button>';
	layer += 		'</div>';
	layer += 		'<div class="pop-body" role="alert">';
	layer += 			msg
	layer += 		'</div>';
	layer += 		'<div class="pop-foot">';
	layer += 			'<div class="pop-btn-wrap01">';
	layer += 				'<button id="btnAlertPop" class="btn-rec01 btnAlertClose" type="button">';
	layer += 					'확인';
	layer += 				'</button>';
	layer += 			'</div>';
	layer += 		'</div>';
	layer += 	'</div>';
	layer += '</div>';
	layer += '</div>';
	
	$("body").append(layer);
	
	// 포커스 트랩 설정
	const $modal = $("#msgPop_" + newMsgId);
	const focusableSelectors = 'a[href], area[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, object, embed, [tabindex="0"], [contenteditable]';
	const $focusableElements = $modal.find(focusableSelectors).filter(":visible");
	const $firstFocusable = $focusableElements.first();
	const $lastFocusable = $focusableElements.last();

	$modal.on("keydown", function(e) {
	    if (e.key === "Tab") {
	        if (e.shiftKey) {
	            if (document.activeElement === $firstFocusable[0]) {
	                e.preventDefault();
	                $lastFocusable.focus();
	            }
	        } else {
	            if (document.activeElement === $lastFocusable[0]) {
	                e.preventDefault();
	                $firstFocusable.focus();
	            }
	        }
	    }
	});	
	
	//""document.getElementById('btnAlertPop').focus();
	
	$('.btnAlertClose').on('click', function (e) {
		// 모달 재사용을 위해 엘리먼트 삭제
		$(".msgPop").remove();
		typeof fnDone=='function'?fnDone.call():'';
		
		// 세션 타임 아웃시 로그인 페이지로
		if( code && (code == "info.session.timeout.msg" || code == "401") )
			location.href="/login";
		
//		메시지 인덱스 지정
		cmmUtil.dropBackModal();
		var $returnEl = $('body').find('[data-return="returnAlert"]');
		if($returnEl){
			$returnEl.focus().removeAttr("data-return");
		}
	});
	cmmUtil.dropBackModal();
	$("#msgPop_"+newMsgId).find(".pop-head-tit").focus();	
}

/**
 * confirm message 
 */
$.confirm = function(){
	$("#confirmLayer").remove();

	var msg=arguments[0];
	var fnDone=arguments[1];
	var fnFail=arguments[2];

	// 버튼텍스트 커스텀 추가
	var txtBtnDone=arguments[3];
	var txtBtnFail=arguments[4];
	txtBtnDone = cmmUtil.isEmpty(txtBtnDone) ? '확인' : txtBtnDone;
	txtBtnFail = cmmUtil.isEmpty(txtBtnFail) ? '취소' : txtBtnFail;

	msg = msg.replace(/\n/gi, "<br>");
	msg = msg.replaceAll("&lt;br/&gt;","<br/>");
	
	var newMsgId = $(".popup-wrap.on.msgPop").length + 1;
	var layer = '<div class="popup-wrap on msgPop" id="msgPop_'+newMsgId+'">';
	
	layer += '<div class="popup-bg over msgPop"></div>';			
	layer += '<div class="pop-up">'
	layer += 	'<div class="pop-up-wrapper w-alert msgPop" role="alertdialog" aria-modal="true">';
	layer += 		'<div class="pop-head">';
	layer += 			'<div class="pop-head-tit">';
	layer += 				'알림';
	layer += 			'</div>';
	layer += 			'<button class="btn-pop-close btnModalMsgClose" aria-label="닫기">';
	layer += 				'<img src="/resources/img/icon/icon-pop-close.png" alt="" aria-hidden="true">';
	layer += 			'</button>';
	layer += 		'</div>';
	layer += 		'<div class="pop-body">';
	layer += 			msg
	layer += 		'</div>';
	layer += 		'<div class="pop-foot">';
	layer += 			'<div class="pop-btn-wrap01">';
	layer += 				'<button id="btnModalMsgApply" class="btn-rec01" type="button">';
	layer += 					txtBtnDone;
	layer += 				'</button>';
	layer += 				'<button class="btn-rec01 bg-2 btnModalMsgClose" type="button">';
	layer += 					txtBtnFail;
	layer += 				'</button>';
	layer += 			'</div>';
	layer += 		'</div>';
	layer += 	'</div>';
	layer += '</div>';
		
	$("body").append(layer);
		
	document.getElementById('btnModalMsgApply').focus();
	
	$('#btnModalMsgApply').on('click', function (e) {
		$(".msgPop").remove();
		typeof fnDone=='function'?fnDone.call():'';
		cmmUtil.dropBackModal();
	});
	
	$('.btnModalMsgClose').on('click', function (e) {
		// 모달 재사용을 위해 엘리먼트 삭제
		$(".msgPop").remove();
		typeof fnFail=='function'?fnFail.call():'';
		cmmUtil.dropBackModal();
		return false;
	});
	
//	메시지 인덱스 지정
	cmmUtil.dropBackModal();
}

/**
 * confirm_tk message 
 * 2026.03.17|이찬우|출금신청 전용 msgUtil 추가
 */
$.confirm_tk = function(){
	$("#confirmLayer").remove();

	var msg=arguments[0];
	var fnDone=arguments[1];
	var fnFail=arguments[2];

	// 버튼텍스트 커스텀 추가
	var txtBtnDone=arguments[3];
	var txtBtnFail=arguments[4];
	txtBtnDone = cmmUtil.isEmpty(txtBtnDone) ? '확인' : txtBtnDone;
	txtBtnFail = cmmUtil.isEmpty(txtBtnFail) ? '취소' : txtBtnFail;

	msg = msg.replace(/\n/gi, "<br>");
	msg = msg.replaceAll("&lt;br/&gt;","<br/>");
	
	var newMsgId = $(".popup-wrap.on.msgPop").length + 1;
	var layer = '<div class="popup-wrap on msgPop" id="msgPop_'+newMsgId+'">';
	
	layer += '<div class="popup-bg over msgPop"></div>';			
	layer += '<div class="pop-up">'
	layer += 	'<div class="pop-up-wrapper w-alert msgPop" role="alertdialog" aria-modal="true" style="max-width:470px;">';
	layer += 		'<div class="pop-head">';
	layer += 			'<div class="pop-head-tit">';
	layer += 				'알림';
	layer += 			'</div>';
	layer += 			'<button class="btn-pop-close btnModalMsgClose" aria-label="닫기">';
	layer += 				'<img src="/resources/img/icon/icon-pop-close.png" alt="" aria-hidden="true">';
	layer += 			'</button>';
	layer += 		'</div>';
	layer += 		'<div class="pop-body">';
	layer += 			msg
	layer += 		'</div>';
	layer += 		'<div class="pop-foot">';
	layer += 			'<div class="pop-btn-wrap01">';
	layer += 				'<button id="btnModalMsgApply" class="btn-rec01" type="button">';
	layer += 					txtBtnDone;
	layer += 				'</button>';
	layer += 				'<button class="btn-rec01 bg-2 btnModalMsgClose" type="button">';
	layer += 					txtBtnFail;
	layer += 				'</button>';
	layer += 			'</div>';
	layer += 		'</div>';
	layer += 	'</div>';
	layer += '</div>';
		
	$("body").append(layer);
		
	document.getElementById('btnModalMsgApply').focus();
	
	$('#btnModalMsgApply').on('click', function (e) {
		$(".msgPop").remove();
		typeof fnDone=='function'?fnDone.call():'';
		cmmUtil.dropBackModal();
	});
	
	$('.btnModalMsgClose').on('click', function (e) {
		// 모달 재사용을 위해 엘리먼트 삭제
		$(".msgPop").remove();
		typeof fnFail=='function'?fnFail.call():'';
		cmmUtil.dropBackModal();
		return false;
	});
	
//	메시지 인덱스 지정
	cmmUtil.dropBackModal();
}